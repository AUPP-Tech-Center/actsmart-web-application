/**
 * =========================================================================
 * ACTSmart Cohort 3 — Google Sheets Auto-Integration Script
 * AUPP Technology Center (ATC)
 * =========================================================================
 *
 * Sheet structure (all tabs in ONE Google Sheet):
 *   - Individual_Registrations  → Student track, Individual type
 *   - Team_Registrations        → Student track, Team type
 *   - Digital_Startup           → Digital Startup track
 *
 * Setup Instructions:
 * 1. Create a new Google Sheet (or open an existing one).
 * 2. Rename / create 3 tabs: Individual_Registrations, Team_Registrations, Digital_Startup
 * 3. Click "Extensions" > "Apps Script".
 * 4. Delete any existing code and paste this entire file.
 * 5. Click "Deploy" > "New deployment".
 * 6. Select type: "Web app".
 * 7. Under "Execute as", choose "Me".
 * 8. Under "Who has access", choose "Anyone".
 * 9. Click "Deploy" and copy the Web App URL.
 * 10. Paste the URL into your project's .env.local as:
 *     GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/..../exec
 */

// Brand colours
var HEADER_BG    = "#142562"; // ATC Navy
var HEADER_FG    = "#ffffff"; // White text
var IND_ACCENT   = "#009639"; // Green  — Individual
var TEAM_ACCENT  = "#ffd300"; // Yellow — Team
var DIG_ACCENT   = "#142562"; // Navy   — Digital Startup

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

    // --- Determine target sheet ---
    var sheetName;
    if (data.sheet_name) {
      // Explicit override from server
      sheetName = data.sheet_name;
    } else if (data.form_type === "digital-startup") {
      sheetName = "Digital_Startup";
    } else if (data.registrationType === "Team" || data["Registration Type"] === "Team") {
      sheetName = "Team_Registrations";
    } else {
      sheetName = "Individual_Registrations";
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(sheetName);

    // Auto-create sheet if it doesn't exist
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    // --- Header row ---
    var lastRow = sheet.getLastRow();
    var headers = [];

    if (lastRow > 0) {
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    } else {
      // Build header list from incoming keys (excluding internal routing keys)
      var skipKeys = ["sheet_name"];
      headers = Object.keys(data).filter(function(k) { return skipKeys.indexOf(k) === -1; });
      sheet.appendRow(headers);
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight("bold").setBackground(HEADER_BG).setFontColor(HEADER_FG);
      sheet.setFrozenRows(1);
    }

    // Add any new columns not yet in headers
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (key === "sheet_name") continue;
      if (headers.indexOf(key) === -1) {
        headers.push(key);
        var newCell = sheet.getRange(1, headers.length);
        newCell.setValue(key).setFontWeight("bold").setBackground(HEADER_BG).setFontColor(HEADER_FG);
      }
    }

    // --- Data row ---
    var newRow = headers.map(function(h) {
      var val = data[h];
      if (val === undefined || val === null) return "";
      if (typeof val === "object") return JSON.stringify(val);
      return val;
    });

    sheet.appendRow(newRow);

    // Light alternating row colour for readability
    var rowNum = sheet.getLastRow();
    if (rowNum % 2 === 0) {
      sheet.getRange(rowNum, 1, 1, headers.length).setBackground("#f0f4ff");
    }

    return ContentService
      .createTextOutput(JSON.stringify({
        result: "success",
        sheet: sheetName,
        registration_id: data.registration_id || data["Registration ID"] || "RECORDED",
        row: rowNum
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        result: "error",
        error: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput(
    "ACTSmart Registration Webhook is active.\n" +
    "Sheets: Individual_Registrations | Team_Registrations | Digital_Startup"
  );
}
