export interface AttachmentPayload {
  field: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64: string;
}

export interface SubmissionPayload {
  registrationId: string;
  formType: "student" | "digital-startup";
  cohortId: string;
  submittedAt: string;
  ipAddress?: string;
  data: Record<string, unknown>;
  base64Attachments?: AttachmentPayload[];
}

export interface SheetSubmissionResult {
  success: boolean;
  method: string;
  sheetName: string;
  message?: string;
  driveLinks?: Record<string, string>;
}

const MAX_SHEET_CELL_CHARS = 40_000; // Safely below Google Sheets 50,000-character cell limit
const CONTROL_CHAR_GLOBAL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const FORMULA_PREFIX_RE = /^[\s\uFEFF\u200B-\u200D]*[=+\-@|]|^[\t\r\n]/;
const APPS_SCRIPT_PATH_RE = /^\/macros\/s\/[A-Za-z0-9_-]{10,}\/exec$/;
const ALLOWED_REDIRECT_HOSTS = new Set([
  "script.google.com",
  "script.googleusercontent.com",
]);
const RESERVED_KEYS = new Set([
  "secret",
  "sheet_name",
  "registration_id",
  "form_type",
  "registration_type",
  "cohort_id",
  "submitted_at",
  "base64Attachments",
  "__proto__",
  "constructor",
  "prototype",
  "Registration ID",
  "Cohort",
  "Track",
  "Submission Date",
]);

export function isValidAppsScriptUrl(raw: string | undefined): boolean {
  const trimmed = raw?.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;
    if (parsed.hostname !== "script.google.com") return false;
    if (parsed.username || parsed.password || parsed.hash) return false;
    return APPS_SCRIPT_PATH_RE.test(parsed.pathname);
  } catch {
    return false;
  }
}

async function postToAppsScript(
  initialUrl: string,
  bodyJson: string
): Promise<Response> {
  const signal = AbortSignal.timeout(20_000);
  let currentUrl = initialUrl;
  let method: "POST" | "GET" = "POST";
  let body: string | undefined = bodyJson;

  for (let hop = 0; hop <= 3; hop++) {
    const res = await fetch(currentUrl, {
      method,
      headers:
        method === "POST" ? { "Content-Type": "application/json" } : undefined,
      redirect: "manual",
      signal,
      body,
    });

    if (res.status < 300 || res.status >= 400) {
      return res;
    }

    const location = res.headers.get("location");
    try {
      await res.body?.cancel();
    } catch {
      // ignore body cancel failure
    }
    if (!location) {
      throw new Error("Apps Script redirect missing Location header");
    }

    const nextUrl = new URL(location, currentUrl);
    if (nextUrl.protocol !== "https:") {
      throw new Error("Apps Script redirect used non-HTTPS scheme");
    }

    if (res.status === 307 || res.status === 308) {
      if (!isValidAppsScriptUrl(nextUrl.toString())) {
        throw new Error("Apps Script 307/308 redirect targeted disallowed URL");
      }
    } else {
      if (!ALLOWED_REDIRECT_HOSTS.has(nextUrl.hostname)) {
        throw new Error("Apps Script redirect targeted disallowed host");
      }
      method = "GET";
      body = undefined;
    }

    currentUrl = nextUrl.toString();
  }

  throw new Error("Too many redirects from Apps Script");
}

function resolveSheetName(
  formType: "student" | "digital-startup",
  data: Record<string, unknown>
): string {
  if (formType === "digital-startup") {
    return "Digital_Startup";
  }
  return data.registrationType === "Team"
    ? "Team_Registrations"
    : "Individual_Registrations";
}

/**
 * Defends against Spreadsheet Formula / CSV / DDE Injection when rows are
 * viewed in Google Sheets or exported to Microsoft Excel.
 */
export function sanitizeSpreadsheetCell(value: string): string {
  const cleaned = value.replace(CONTROL_CHAR_GLOBAL_RE, "");
  const truncated =
    cleaned.length > MAX_SHEET_CELL_CHARS
      ? `${cleaned.slice(0, MAX_SHEET_CELL_CHARS)}... [truncated]`
      : cleaned;

  if (FORMULA_PREFIX_RE.test(truncated)) {
    return `'${truncated}`;
  }
  return truncated;
}

function serializeCellValue(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) {
    if (value.length === 0) return "";
    const allPrimitives = value.every(
      (item) =>
        typeof item === "string" ||
        typeof item === "number" ||
        typeof item === "boolean"
    );
    const joined = allPrimitives ? value.join(", ") : JSON.stringify(value);
    return sanitizeSpreadsheetCell(joined);
  }
  if (typeof value === "object") {
    return sanitizeSpreadsheetCell(JSON.stringify(value));
  }
  return sanitizeSpreadsheetCell(String(value));
}

/**
 * Append submission to Google Sheets via Google Apps Script Web App
 * (Cloudflare Workers compatible — uses standard Web Fetch, no Node-only SDKs).
 * Falls back to local JSONL file only when GOOGLE_APPS_SCRIPT_URL is unset in local Node dev.
 */
export async function appendToGoogleSheet(
  payload: SubmissionPayload
): Promise<SheetSubmissionResult> {
  const {
    registrationId,
    formType,
    cohortId,
    submittedAt,
    data,
    base64Attachments = [],
  } = payload;

  const sheetName = resolveSheetName(formType, data);

  // Flatten nested objects and arrays for clean, formula-safe tabular spreadsheet rows
  const flattenedData: Record<string, string> = {
    "Registration ID": sanitizeSpreadsheetCell(registrationId),
    Cohort: sanitizeSpreadsheetCell(cohortId),
    Track: sanitizeSpreadsheetCell(
      formType === "digital-startup" && data.selectedTrack
        ? String(data.selectedTrack)
        : data.registrationType
        ? `Student (${String(data.registrationType)})`
        : formType
    ),
    "Submission Date": sanitizeSpreadsheetCell(submittedAt),
  };

  for (const [key, value] of Object.entries(data)) {
    if (RESERVED_KEYS.has(key)) continue;
    flattenedData[key] = serializeCellValue(value);
  }

  // 1. Primary path: Authenticated Google Apps Script Web App
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const isProd = process.env.NODE_ENV === "production";
  const allowUnverified = process.env.ALLOW_UNVERIFIED_SUBMISSIONS === "true";

  if (appsScriptUrl) {
    if (!isValidAppsScriptUrl(appsScriptUrl)) {
      console.error("GOOGLE_APPS_SCRIPT_URL failed strict HTTPS Apps Script validation.");
      return {
        success: false,
        method: "Google Apps Script Web App",
        sheetName,
        message: "Server integration URL is misconfigured.",
      };
    }

    const sharedSecret = process.env.APPS_SCRIPT_SHARED_SECRET?.trim();

    if (!sharedSecret && isProd && !allowUnverified) {
      console.error("APPS_SCRIPT_SHARED_SECRET is not configured in production.");
      return {
        success: false,
        method: "Google Apps Script Web App",
        sheetName,
        message: "Server integration secret is not configured.",
      };
    }

    try {
      const requestBody: Record<string, unknown> = {
        ...flattenedData,
        registration_id: registrationId,
        form_type: formType,
        registration_type: data.registrationType ? String(data.registrationType) : "",
        cohort_id: cohortId,
        sheet_name: sheetName,
        submitted_at: submittedAt,
        ...(sharedSecret ? { secret: sharedSecret } : {}),
      };

      if (base64Attachments.length > 0) {
        requestBody.base64Attachments = base64Attachments.map((att) => ({
          field: att.field,
          fileName: att.fileName,
          mimeType: att.mimeType,
          sizeBytes: att.sizeBytes,
          base64: att.base64,
        }));
      }

      const response = await postToAppsScript(
        appsScriptUrl,
        JSON.stringify(requestBody)
      );

      const responseText = await response.text();
      const trimmed = responseText.trim();

      if (!response.ok) {
        console.error(`Apps Script HTTP error (${response.status}).`);
        return {
          success: false,
          method: "Google Apps Script Web App",
          sheetName,
          message: `Google Apps Script returned HTTP ${response.status}.`,
        };
      }

      // Google returns HTTP 200 HTML Sign-In page when Web App access isn't set to "Anyone"
      if (
        trimmed.startsWith("<!DOCTYPE") ||
        trimmed.startsWith("<html") ||
        trimmed.startsWith("<HTML")
      ) {
        console.error(
          "Apps Script returned an HTML page instead of JSON. Verify deployment access is 'Anyone'."
        );
        return {
          success: false,
          method: "Google Apps Script Web App",
          sheetName,
          message:
            "Google Apps Script returned an HTML page instead of JSON. Check Web App deployment access.",
        };
      }

      if (!trimmed) {
        console.error("Apps Script returned an empty response body.");
        return {
          success: false,
          method: "Google Apps Script Web App",
          sheetName,
          message: "Google Apps Script returned an empty response.",
        };
      }

      try {
        const parsed = JSON.parse(trimmed) as {
          result?: string;
          status?: string;
          success?: boolean;
          error?: string;
          drive_links?: Record<string, string>;
        };
        const isExplicitSuccess =
          parsed.result === "success" ||
          parsed.status === "success" ||
          parsed.success === true;
        if (
          !isExplicitSuccess ||
          parsed.result === "error" ||
          parsed.status === "error" ||
          parsed.success === false
        ) {
          console.error("Apps Script did not confirm submission success.");
          return {
            success: false,
            method: "Google Apps Script Web App",
            sheetName,
            message: "Google Apps Script rejected the submission.",
          };
        }

        return {
          success: true,
          method: "Google Apps Script Web App",
          sheetName,
          driveLinks: parsed.drive_links,
          message: `Saved to sheet "${sheetName}" via Apps Script`,
        };
      } catch {
        console.error("Apps Script returned non-JSON response.");
        return {
          success: false,
          method: "Google Apps Script Web App",
          sheetName,
          message: "Apps Script returned an unexpected non-JSON response.",
        };
      }
    } catch (err: unknown) {
      const errName = err instanceof Error ? err.name : "Error";
      console.error(`Apps Script request failed (${errName}).`);
      return {
        success: false,
        method: "Google Apps Script Web App",
        sheetName,
        message: "Failed to connect to Google Apps Script webhook.",
      };
    }
  }

  // 2. Local development fallback (never enabled in production unless explicitly overridden)
  if (isProd && !allowUnverified) {
    console.error("GOOGLE_APPS_SCRIPT_URL is not configured in production.");
    return {
      success: false,
      method: "Unconfigured Storage",
      sheetName,
      message: "GOOGLE_APPS_SCRIPT_URL is not configured in production.",
    };
  }

  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
    }

    const logFile = path.join(dataDir, "submissions.jsonl");
    const entry =
      JSON.stringify({
        registrationId,
        formType,
        sheetName,
        cohortId,
        submittedAt,
        record: flattenedData,
      }) + "\n";

    fs.appendFileSync(logFile, entry, { encoding: "utf8", mode: 0o600 });

    return {
      success: true,
      method: "Local Storage Fallback",
      sheetName,
      message:
        "Recorded to local data/submissions.jsonl (configure GOOGLE_APPS_SCRIPT_URL for live Google Sheets sync)",
    };
  } catch {
    console.error("Storage unavailable in current runtime.");
    return {
      success: false,
      method: "Unconfigured Storage",
      sheetName,
      message:
        "GOOGLE_APPS_SCRIPT_URL is not configured and local file storage is unavailable in this hosting environment.",
    };
  }
}
