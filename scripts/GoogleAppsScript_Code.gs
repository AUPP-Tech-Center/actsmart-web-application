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
 * 4. Click "Deploy" > "New deployment".
 * 5. Select type: "Web app".
 * 6. Under "Execute as", select "Me".
 * 7. Under "Who has access", select "Anyone".
 * 8. Click "Deploy" and copy the Web App URL.
 * 9. Paste the URL into your project's .env.local file as:
 *    GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/..../exec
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

    var sheetName = data.sheet_name || (data.form_type === "student" ? "Student_Registrations" : "Digital_Startups");
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    // Read or initialize header row
    var lastRow = sheet.getLastRow();
    var headers = [];

    if (lastRow > 0) {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    } else {
      // Create headers dynamically from keys
      headers = Object.keys(data).filter(function(k) { return k !== "sheet_name"; });
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#142562").setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    // Ensure any new field not yet in headers is added as a column
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (key === "sheet_name") continue;
      if (headers.indexOf(key) === -1) {
        headers.push(key);
        sheet.getRange(1, headers.length).setValue(key).setFontWeight("bold").setBackground("#142562").setFontColor("#ffffff");
      }
    }

    // Build row based on header sequence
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
  return ContentService.createTextOutput("ACTSmart Registration Webhook is active.");
}
