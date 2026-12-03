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
const FORMULA_PREFIX_RE = /^[\s]*[=+\-@\t\r]/;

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
  const truncated =
    value.length > MAX_SHEET_CELL_CHARS
      ? `${value.slice(0, MAX_SHEET_CELL_CHARS)}... [truncated]`
      : value;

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
    flattenedData[key] = serializeCellValue(value);
  }

  // 1. Primary path: Authenticated Google Apps Script Web App
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  if (appsScriptUrl && appsScriptUrl.startsWith("https://")) {
    const sharedSecret = process.env.APPS_SCRIPT_SHARED_SECRET?.trim();
    const isProd = process.env.NODE_ENV === "production";
    const allowUnverified = process.env.ALLOW_UNVERIFIED_SUBMISSIONS === "true";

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
        ...(sharedSecret ? { secret: sharedSecret } : {}),
        registration_id: registrationId,
        form_type: formType,
        registration_type: data.registrationType ? String(data.registrationType) : "",
        cohort_id: cohortId,
        sheet_name: sheetName,
        submitted_at: submittedAt,
        ...flattenedData,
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

      const response = await fetch(appsScriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
        body: JSON.stringify(requestBody),
      });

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

      if (trimmed) {
        try {
          const parsed = JSON.parse(trimmed) as {
            result?: string;
            status?: string;
            success?: boolean;
            error?: string;
            drive_links?: Record<string, string>;
          };
          if (
            parsed.result === "error" ||
            parsed.status === "error" ||
            parsed.success === false
          ) {
            console.error("Apps Script reported an application error.");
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
          if (/error|exception|failed|unauthorized/i.test(trimmed)) {
            return {
              success: false,
              method: "Google Apps Script Web App",
              sheetName,
              message: "Apps Script reported an unexpected error.",
            };
          }
        }
      }

      return {
        success: true,
        method: "Google Apps Script Web App",
        sheetName,
        message: `Saved to sheet "${sheetName}" via Apps Script`,
      };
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

  // 2. Local development fallback (Node.js only — skipped gracefully on Cloudflare Workers)
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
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

    fs.appendFileSync(logFile, entry, "utf8");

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
