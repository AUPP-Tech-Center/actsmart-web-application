/**
 * =========================================================================
 * ACTSmart Cohort 3 - Google Sheets & Google Drive Auto-Integration Script
 * AUPP Technology Center (ATC)
 * =========================================================================
 *
 * Security & Deployment Instructions:
 * 1. Open your target Google Sheet.
 * 2. Click "Extensions" > "Apps Script".
 * 3. Delete any code in the editor and paste this entire file.
 * 4. Open "Project Settings" > "Script Properties" and add:
 *      - APPS_SCRIPT_SHARED_SECRET : <Strong random hex token matching Cloudflare Workers secret>
 *      - GOOGLE_DRIVE_FOLDER_ID    : <Your Google Drive Folder ID> (for uploaded files)
 * 5. Click "Deploy" > "New deployment" (or "Manage deployments" > Edit > New version).
 * 6. Select type: "Web app" -> Execute as: "Me" -> Who has access: "Anyone".
 * 7. Set the generated /exec URL and the SAME APPS_SCRIPT_SHARED_SECRET in
 *    Cloudflare Workers Secrets (`wrangler secret put ...`) and `.env.local`.
 */

var ALLOWED_SHEETS_ = {
  Individual_Registrations: true,
  Team_Registrations: true,
  Digital_Startup: true,
};

var ALLOWED_ATTACHMENT_FIELDS_ = {
  registrationProof: true,
  pitchDeck: true,
  businessModelCanvas: true,
  memberCv_1: true,
  memberCv_2: true,
  memberCv_3: true,
  memberCv_4: true,
};

var ALLOWED_MIMES_ = {
  "application/pdf": true,
  "image/png": true,
  "image/jpeg": true,
};

var MAX_CELL_CHARS_ = 40000;
var FORMULA_PREFIX_RE_ = /^[\s]*[=+\-@\t\r]/;

function safeEqual_(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  var mismatch = a.length === b.length ? 0 : 1;
  var len = Math.max(a.length, b.length);
  for (var i = 0; i < len; i++) {
    var ca = i < a.length ? a.charCodeAt(i) : 0;
    var cb = i < b.length ? b.charCodeAt(i) : 0;
    mismatch |= ca ^ cb;
  }
  return mismatch === 0;
}

function sanitizeCell_(val) {
  if (val === undefined || val === null) return "";
  var str = typeof val === "object" ? JSON.stringify(val) : String(val);
  if (str.length > MAX_CELL_CHARS_) {
    str = str.slice(0, MAX_CELL_CHARS_) + "... [truncated]";
  }
  if (FORMULA_PREFIX_RE_.test(str)) {
    return "'" + str;
  }
  return str;
}

function sanitizeFolderName_(name) {
  return String(name || "ACTSmart_Submission")
    .replace(/[\r\n\t\\/:*?"<>|]+/g, "_")
    .trim()
    .slice(0, 80);
}

function resolveTargetSheetName_(data) {
  if (data.sheet_name && ALLOWED_SHEETS_[data.sheet_name]) {
    return data.sheet_name;
  }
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
    if (!rawData) {
      return ContentService.createTextOutput(JSON.stringify({
        result: "error",
        error: "Missing payload"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(rawData);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return ContentService.createTextOutput(JSON.stringify({
        result: "error",
        error: "Invalid payload"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // 1. Authenticate caller via shared secret configured in Script Properties
    var expectedSecret = PropertiesService.getScriptProperties().getProperty("APPS_SCRIPT_SHARED_SECRET");
    if (!expectedSecret || !safeEqual_(String(data.secret || ""), String(expectedSecret))) {
      return ContentService.createTextOutput(JSON.stringify({
        result: "error",
        error: "Unauthorized"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    delete data.secret;

    // 2. Save whitelisted uploaded attachments to Google Drive
    var driveLinksMap = {};
    var driveFolderId = PropertiesService.getScriptProperties().getProperty("GOOGLE_DRIVE_FOLDER_ID");
    if (Array.isArray(data.base64Attachments) && data.base64Attachments.length > 0) {
      if (driveFolderId) {
        var rootFolder = DriveApp.getFolderById(driveFolderId);
        var folderLabel = sanitizeFolderName_(
          (data.registration_id || "ACTSmart_" + new Date().getTime()) +
          (data.businessName ? " - " + data.businessName : "")
        );
        var subFolder = rootFolder.createFolder(folderLabel);
        var summaryLinks = [];

        var maxFiles = Math.min(data.base64Attachments.length, 7);
        for (var f = 0; f < maxFiles; f++) {
          var att = data.base64Attachments[f];
          if (!att || !att.base64 || !ALLOWED_ATTACHMENT_FIELDS_[att.field]) continue;
          var safeMime = ALLOWED_MIMES_[att.mimeType] ? att.mimeType : "application/octet-stream";
          var safeFileName = sanitizeFolderName_(att.fileName || (att.field + "_" + f));
          var bytes = Utilities.base64Decode(att.base64);
          var blob = Utilities.newBlob(bytes, safeMime, safeFileName);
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
          "Attachments received, but GOOGLE_DRIVE_FOLDER_ID is not set in Script Properties.";
      }
      delete data.base64Attachments;
    }

    // 3. Route strictly to one of the 3 allowed tabs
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
      headers = Object.keys(data).filter(function(k) {
        return k !== "sheet_name" && k !== "secret";
      });
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight("bold")
        .setBackground("#142562")
        .setFontColor("#ffffff");
      sheet.setFrozenRows(1);
    }

    // Dynamically append any newly added schema columns (skipping internal/prototype keys)
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (key === "sheet_name" || key === "secret" || key === "__proto__" || key === "constructor") {
        continue;
      }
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
      return sanitizeCell_(data[h]);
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
    Logger.log("ACTSmart webhook error: " + error);
    return ContentService.createTextOutput(JSON.stringify({
      result: "error",
      error: "Internal processing error"
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("OK");
}
