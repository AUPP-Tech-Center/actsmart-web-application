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
  data: Record<string, any>;
  base64Attachments?: AttachmentPayload[];
}

export interface SheetSubmissionResult {
  success: boolean;
  method: string;
  sheetName: string;
  message?: string;
  driveLinks?: Record<string, string>;
}

function resolveSheetName(
  formType: "student" | "digital-startup",
  data: Record<string, any>
): string {
  if (formType === "digital-startup") {
    return "Digital_Startup";
  }
  return data.registrationType === "Team"
    ? "Team_Registrations"
    : "Individual_Registrations";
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
    return allPrimitives ? value.join(", ") : JSON.stringify(value);
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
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

  // Flatten nested objects and arrays for clean tabular spreadsheet rows
  const flattenedData: Record<string, string> = {
    "Registration ID": registrationId,
    Cohort: cohortId,
    Track:
      formType === "digital-startup" && data.selectedTrack
        ? String(data.selectedTrack)
        : data.registrationType
        ? `Student (${data.registrationType})`
        : formType,
    "Submission Date": submittedAt,
  };

  for (const [key, value] of Object.entries(data)) {
    flattenedData[key] = serializeCellValue(value);
  }

  // 1. Primary path: Google Apps Script Web App (works identically locally and on Cloudflare Workers)
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  if (appsScriptUrl && appsScriptUrl.startsWith("http")) {
    try {
      const requestBody: Record<string, any> = {
        registration_id: registrationId,
        form_type: formType,
        registration_type: data.registrationType || "",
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
        body: JSON.stringify(requestBody),
      });

      const responseText = await response.text();
      const trimmed = responseText.trim();

      if (!response.ok) {
        console.error(
          `Apps Script HTTP error (${response.status}):`,
          trimmed.slice(0, 300)
        );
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
            "Google Apps Script returned an HTML page instead of JSON. Check that Web App deployment access is set to 'Anyone'.",
        };
      }

      if (trimmed) {
        try {
          const parsed = JSON.parse(trimmed);
          if (
            parsed.result === "error" ||
            parsed.status === "error" ||
            parsed.success === false
          ) {
            console.error("Apps Script application error:", parsed);
            return {
              success: false,
              method: "Google Apps Script Web App",
              sheetName,
              message: parsed.error || "Google Apps Script reported an error.",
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
          // Some custom Apps Script deployments return plain text "OK" / "Success"
          if (/error|exception|failed/i.test(trimmed)) {
            return {
              success: false,
              method: "Google Apps Script Web App",
              sheetName,
              message: `Apps Script error: ${trimmed.slice(0, 200)}`,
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
    } catch (err: any) {
      console.error("Apps Script request failed:", err?.message || err);
      return {
        success: false,
        method: "Google Apps Script Web App",
        sheetName,
        message:
          err?.message || "Failed to connect to Google Apps Script webhook.",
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
  } catch (storeErr: any) {
    console.error("Storage unavailable:", storeErr);
    return {
      success: false,
      method: "Unconfigured Storage",
      sheetName,
      message:
        "GOOGLE_APPS_SCRIPT_URL is not configured and local file storage is unavailable in this hosting environment.",
    };
  }
}
