/**
 * =========================================================================
 * ACTSmart Cohort 3 - Google Sheets Auto-Integration Script
 * AUPP Technology Center (ATC)
 * =========================================================================
 *
 * Instructions:
 * 1. Open your target Google Sheet.
 * 2. Click "Extensions" > "Apps Script".
 * 3. Delete any code in the editor and paste this entire file.
 * 4. (Optional) To also save uploaded files into Google Drive, set a Script Property
 *    named GOOGLE_DRIVE_FOLDER_ID pointing to your target Drive folder ID.
 * 5. Click "Deploy" > "New deployment".
 * 6. Select type: "Web app" -> Execute as: "Me" -> Who has access: "Anyone".
 * 7. Copy the Web App URL into .env.local as GOOGLE_APPS_SCRIPT_URL=...
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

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

    // Optional: save base64 attachments into Google Drive if provided & folder configured
    var driveFolderId = PropertiesService.getScriptProperties().getProperty("GOOGLE_DRIVE_FOLDER_ID");
    if (driveFolderId && Array.isArray(data.base64Attachments) && data.base64Attachments.length > 0) {
      var folder = DriveApp.getFolderById(driveFolderId);
      var subFolder = folder.createFolder(data.registration_id || ("ACTSmart_" + new Date().getTime()));
      var driveLinks = [];
      for (var f = 0; f < data.base64Attachments.length; f++) {
        var att = data.base64Attachments[f];
        var bytes = Utilities.base64Decode(att.base64);
        var blob = Utilities.newBlob(bytes, att.mimeType || "application/octet-stream", att.fileName || ("file_" + f));
        var created = subFolder.createFile(blob);
        driveLinks.push(att.field + ": " + created.getUrl());
      }
      data.drive_attachment_links = driveLinks.join("\n");
      delete data.base64Attachments;
    }

    var sheetName = data.sheet_name || (data.form_type === "student" ? "Student_Registrations" : "Digital_Startups");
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
      row: sheet.getLastRow()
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
  return ContentService.createTextOutput("ACTSmart Cohort 3 Registration Webhook is active.");
}
