import { google } from "googleapis";
import fs from "fs";
import path from "path";

export interface SubmissionPayload {
  registrationId: string;
  formType: "student" | "digital-startup";
  cohortId: string;
  submittedAt: string;
  ipAddress?: string;
  data: Record<string, any>;
}

function serializeCellValue(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (Array.isArray(value)) {
    if (value.length === 0) return "";
    const allPrimitives = value.every(
      (item) => typeof item === "string" || typeof item === "number" || typeof item === "boolean"
    );
    return allPrimitives ? value.join(", ") : JSON.stringify(value);
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

/**
 * Append submission to Google Sheets or Google Apps Script Web App
 */
export async function appendToGoogleSheet(
  payload: SubmissionPayload
): Promise<{ success: boolean; method: string; message?: string }> {
  const { registrationId, formType, cohortId, submittedAt, data } = payload;
  const sheetName = formType === "student" ? "Student_Registrations" : "Digital_Startups";

  // Flatten nested objects and arrays for tabular sheet rows
  const flattenedData: Record<string, string> = {
    "Registration ID": registrationId,
    Cohort: cohortId,
    Track: formType === "digital-startup" && data.selectedTrack ? String(data.selectedTrack) : formType,
    "Submission Date": submittedAt,
  };

  for (const [key, value] of Object.entries(data)) {
    flattenedData[key] = serializeCellValue(value);
  }

  // 1. Check if Google Apps Script Web App URL is configured
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
  if (appsScriptUrl && appsScriptUrl.startsWith("http")) {
    try {
      const response = await fetch(appsScriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          registration_id: registrationId,
          form_type: formType,
          cohort_id: cohortId,
          sheet_name: sheetName,
          submitted_at: submittedAt,
          ...flattenedData,
        }),
      });

      if (response.ok) {
        return {
          success: true,
          method: "Google Apps Script Web App",
          message: `Saved to sheet via Apps Script (HTTP ${response.status})`,
        };
      }
      console.warn(`Apps Script returned HTTP ${response.status}, falling back to local backup.`);
    } catch (err: any) {
      console.warn("Apps Script submission error, falling back:", err?.message);
    }
  }

  // 2. Check if Google Sheets Service Account API is configured
  const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  const sheetId =
    formType === "student"
      ? process.env.GOOGLE_SHEET_ID_STUDENT || process.env.GOOGLE_SHEET_ID
      : process.env.GOOGLE_SHEET_ID_DIGITAL || process.env.GOOGLE_SHEET_ID;

  if (serviceEmail && rawKey && sheetId) {
    try {
      const privateKey = rawKey.replace(/\\n/g, "\n");
      const auth = new google.auth.JWT({
        email: serviceEmail,
        key: privateKey,
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      });

      const sheets = google.sheets({ version: "v4", auth });

      const values = Object.values(flattenedData);

      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: `${sheetName}!A:ZZ`,
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [values],
        },
      });

      return {
        success: true,
        method: "Google Sheets v4 API",
        message: "Appended to spreadsheet via Service Account",
      };
    } catch (apiErr: any) {
      console.error("Google Sheets v4 API error:", apiErr);
    }
  }

  // 3. Fallback / Local Audit Record
  try {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const logFile = path.join(dataDir, "submissions.jsonl");
    const entry =
      JSON.stringify({
        registrationId,
        formType,
        cohortId,
        submittedAt,
        record: flattenedData,
      }) + "\n";

    fs.appendFileSync(logFile, entry, "utf8");

    return {
      success: true,
      method: "Local Storage Fallback",
      message: "Recorded to local data store (configure GOOGLE_APPS_SCRIPT_URL for live sheets sync)",
    };
  } catch (storeErr: any) {
    console.error("Error saving local record:", storeErr);
    return {
      success: false,
      method: "Failed",
      message: storeErr?.message || "Storage error",
    };
  }
}
