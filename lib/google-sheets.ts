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

/**
 * Append submission to Google Sheets or Google Apps Script Web App
 */
export async function appendToGoogleSheet(
  payload: SubmissionPayload
): Promise<{ success: boolean; method: string; message?: string }> {
  const { registrationId, formType, cohortId, submittedAt, data } = payload;
  // Route to 1 of 3 sheets based on form type + registration type
  let sheetName: string;
  if (formType === "digital-startup") {
    sheetName = "Digital_Startup";
  } else if (data.registrationType === "Team") {
    sheetName = "Team_Registrations";
  } else {
    sheetName = "Individual_Registrations";
  }

  // Flatten nested objects and arrays for tabular sheet rows
  const flattenedData: Record<string, string> = {
    "Registration ID": registrationId,
    "Cohort": cohortId,
    "Track": formType,
    "Submission Date": submittedAt,
  };

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) {
      flattenedData[key] = "";
    } else if (Array.isArray(value)) {
      flattenedData[key] = JSON.stringify(value);
    } else if (typeof value === "object") {
      flattenedData[key] = JSON.stringify(value);
    } else {
      flattenedData[key] = String(value);
    }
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

      return {
        success: true,
        method: "Google Apps Script Web App",
        message: `Saved to sheet via Apps Script (HTTP ${response.status})`,
      };
    } catch (err: any) {
      console.warn("Apps Script submission error, falling back:", err?.message);
    }
  }

  // 2. Check if Google Sheets Service Account API is configured
  const serviceEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  // Single workbook with 3 sheets — use GOOGLE_SHEET_ID for all form types
  const sheetId = process.env.GOOGLE_SHEET_ID;

  if (serviceEmail && rawKey && sheetId) {
    try {
      const privateKey = rawKey.replace(/\\n/g, "\n");
      const auth = new google.auth.JWT({
        email: serviceEmail,
        key: privateKey,
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      });

      const sheets = google.sheets({ version: "v4", auth });

      // Build row array
      const values = [
        registrationId,
        cohortId,
        formType,
        submittedAt,
        ...Object.values(data).map((v) =>
          typeof v === "object" ? JSON.stringify(v) : String(v ?? "")
        ),
      ];

      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: `${sheetName}!A:Z`,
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
      // continue to local backup
    }
  }

  // 3. Fallback / Local Audit Record
  try {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const logFile = path.join(dataDir, "submissions.jsonl");
    const entry = JSON.stringify({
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
