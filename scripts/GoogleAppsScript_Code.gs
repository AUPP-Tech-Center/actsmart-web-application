/**
 * =========================================================================
 * ACTSmart Cohort 3 - Google Sheets & Google Drive Auto-Integration Script
 * AUPP Technology Center (ATC)
 * =========================================================================
 *
 * Instructions:
 * 1. Open your target Google Sheet.
 * 2. Click "Extensions" > "Apps Script".
 * 3. Delete any code in the editor and paste this entire file.
 * 4. (Recommended for File Uploads) Open "Project Settings" > "Script Properties"
 *    and add:
 *      Property: GOOGLE_DRIVE_FOLDER_ID
 *      Value:    <Your Google Drive Folder ID>
 *    (The folder ID is the string after /folders/ in the Drive URL.)
 * 5. Click "Deploy" > "New deployment" (or "Manage deployments" > Edit > New version).
 * 6. Select type: "Web app" -> Execute as: "Me" -> Who has access: "Anyone".
 * 7. Copy the Web App /exec URL into:
 *      - .env.local (for local dev): GOOGLE_APPS_SCRIPT_URL=...
 *      - Cloudflare Workers Environment Variables / Secrets (for production)
 */

function resolveTargetSheetName_(data) {
  if (data.sheet_name) return data.sheet_name;
  if (data.form_type === "digital-startup") return "Digital_Startup";
  if (data.registration_type === "Team" || data.registrationType === "Team") {
    return "Team_Registrations";
  }
  return "Individual_Registrations";
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(15000);

  try {
    var rawData = e.postData ? e.postData.contents : null;
    var data = {};

    if (rawData) {
      try {
        data = JSON.parse(rawData);
      } catch (err) {
        data = e.parameter || {};
      }
    } else {
      data = e.parameter || {};
    }

    // Save uploaded attachments (Registration Proof, CVs, Pitch Deck, BMC/Lean Canvas) to Google Drive
    var driveLinksMap = {};
    var driveFolderId = PropertiesService.getScriptProperties().getProperty("GOOGLE_DRIVE_FOLDER_ID");
    if (Array.isArray(data.base64Attachments) && data.base64Attachments.length > 0) {
      if (driveFolderId) {
        var rootFolder = DriveApp.getFolderById(driveFolderId);
        var folderLabel = (data.registration_id || "ACTSmart_" + new Date().getTime()) +
          (data.businessName ? " - " + data.businessName : "");
        var subFolder = rootFolder.createFolder(folderLabel);
        var summaryLinks = [];

        for (var f = 0; f < data.base64Attachments.length; f++) {
          var att = data.base64Attachments[f];
          if (!att || !att.base64) continue;
          var bytes = Utilities.base64Decode(att.base64);
          var blob = Utilities.newBlob(
            bytes,
            att.mimeType || "application/octet-stream",
            att.fileName || (att.field + "_" + f)
          );
          var created = subFolder.createFile(blob);
          var fileUrl = created.getUrl();
          driveLinksMap[att.field] = fileUrl;
          data[att.field + "_drive_url"] = fileUrl;
          summaryLinks.push(att.field + ": " + fileUrl);
        }

        data.drive_folder_url = subFolder.getUrl();
        data.drive_attachment_links = summaryLinks.join("\n");
      } else {
        data.drive_attachment_note =
          "Attachments received (" + data.base64Attachments.length +
          " file(s)), but GOOGLE_DRIVE_FOLDER_ID is not set in Script Properties.";
      }
      delete data.base64Attachments;
    }

    var sheetName = resolveTargetSheetName_(data);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    var lastRow = sheet.getLastRow();
    var headers = [];

    if (lastRow > 0) {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    } else {
      headers = Object.keys(data).filter(function(k) { return k !== "sheet_name"; });
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight("bold")
        .setBackground("#142562")
        .setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    // Dynamically append any new columns when form schema evolves
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (key === "sheet_name") continue;
      if (headers.indexOf(key) === -1) {
        headers.push(key);
        sheet.getRange(1, headers.length)
          .setValue(key)
          .setFontWeight("bold")
          .setBackground("#142562")
          .setFontColor("#ffffff");
      }
    }

    var newRow = headers.map(function(h) {
      var val = data[h];
      if (val === undefined || val === null) return "";
      if (typeof val === "object") return JSON.stringify(val);
      return val;
    });

    sheet.appendRow(newRow);

    return ContentService.createTextOutput(JSON.stringify({
      result: "success",
      registration_id: data.registration_id || "RECORDED",
      sheet_name: sheetName,
      row: sheet.getLastRow(),
      drive_links: driveLinksMap
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      result: "error",
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput(
    "ACTSmart Registration Webhook is active.\nSheets: Individual_Registrations | Team_Registrations | Digital_Startup"
  );
}
