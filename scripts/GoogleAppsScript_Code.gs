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
var MAX_PAYLOAD_CHARS_ = 8 * 1024 * 1024;
var MAX_FILE_BYTES_ = 2 * 1024 * 1024;
var MAX_BASE64_CHARS_ = 2850000;
var MAX_COLUMNS_ = 150;
var CONTROL_CHAR_GLOBAL_RE_ = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
var FORMULA_PREFIX_RE_ = /^[\s\uFEFF\u200B-\u200D]*[=+\-@|]|^[\t\r\n]/;

var BLOCKED_KEYS_ = {
  sheet_name: true,
  secret: true,
  base64Attachments: true,
  "__proto__": true,
  constructor: true,
  prototype: true,
};

function hasOwn_(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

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
  str = str.replace(CONTROL_CHAR_GLOBAL_RE_, "");
  if (str.length > MAX_CELL_CHARS_) {
    str = str.slice(0, MAX_CELL_CHARS_) + "... [truncated]";
  }
  if (FORMULA_PREFIX_RE_.test(str)) {
    return "'" + str;
  }
  return str;
}

function sanitizeFolderName_(name) {
  var cleaned = String(name || "ACTSmart_Submission")
    .replace(/[\u0000-\u001F\u007F\\/:*?"<>|]+/g, "_")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 80);
  return cleaned || "ACTSmart_Submission";
}

function sanitizeAttachmentName_(name, fallbackBase) {
  var cleaned = String(name || fallbackBase || "upload")
    .replace(/[\u0000-\u001F\u007F\\/:*?"<>|]+/g, "_")
    .replace(/^\.+/, "")
    .trim();
  if (!cleaned) return fallbackBase || "upload";
  var dotIdx = cleaned.lastIndexOf(".");
  if (dotIdx > 0 && cleaned.length - dotIdx <= 6) {
    var ext = cleaned.slice(dotIdx);
    var stem = cleaned.slice(0, dotIdx).slice(0, Math.max(1, 120 - ext.length));
    return stem + ext;
  }
  return cleaned.slice(0, 120);
}

function verifyMagicBytes_(mimeType, bytes) {
  if (!bytes || !bytes.length) return false;
  if (mimeType === "application/pdf") {
    return (
      bytes.length >= 5 &&
      (bytes[0] & 0xff) === 0x25 &&
      (bytes[1] & 0xff) === 0x50 &&
      (bytes[2] & 0xff) === 0x44 &&
      (bytes[3] & 0xff) === 0x46 &&
      (bytes[4] & 0xff) === 0x2d
    );
  }
  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      (bytes[0] & 0xff) === 0x89 &&
      (bytes[1] & 0xff) === 0x50 &&
      (bytes[2] & 0xff) === 0x4e &&
      (bytes[3] & 0xff) === 0x47 &&
      (bytes[4] & 0xff) === 0x0d &&
      (bytes[5] & 0xff) === 0x0a &&
      (bytes[6] & 0xff) === 0x1a &&
      (bytes[7] & 0xff) === 0x0a
    );
  }
  if (mimeType === "image/jpeg") {
    if (
      bytes.length < 4 ||
      (bytes[0] & 0xff) !== 0xff ||
      (bytes[1] & 0xff) !== 0xd8 ||
      (bytes[2] & 0xff) !== 0xff
    ) {
      return false;
    }
    var marker = bytes[3] & 0xff;
    return (
      (marker >= 0xe0 && marker <= 0xef) ||
      marker === 0xdb ||
      marker === 0xc0 ||
      marker === 0xc4 ||
      marker === 0xee ||
      marker === 0xfe
    );
  }
  return false;
}

function resolveTargetSheetName_(data) {
  if (typeof data.sheet_name === "string" && hasOwn_(ALLOWED_SHEETS_, data.sheet_name)) {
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
  var hasLock = lock.tryLock(15000);
  if (!hasLock) {
    return ContentService.createTextOutput(JSON.stringify({
      result: "error",
      error: "Server busy, please retry"
    })).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    var rawData = e && e.postData ? e.postData.contents : null;
    if (!rawData) {
      return ContentService.createTextOutput(JSON.stringify({
        result: "error",
        error: "Missing payload"
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (rawData.length > MAX_PAYLOAD_CHARS_) {
      return ContentService.createTextOutput(JSON.stringify({
        result: "error",
        error: "Payload too large"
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
    var expectedSecret = String(
      PropertiesService.getScriptProperties().getProperty("APPS_SCRIPT_SHARED_SECRET") || ""
    ).trim();
    if (
      expectedSecret.length < 16 ||
      typeof data.secret !== "string" ||
      !safeEqual_(data.secret, expectedSecret)
    ) {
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
          if (
            !att ||
            typeof att.field !== "string" ||
            !hasOwn_(ALLOWED_ATTACHMENT_FIELDS_, att.field) ||
            typeof att.mimeType !== "string" ||
            !hasOwn_(ALLOWED_MIMES_, att.mimeType) ||
            typeof att.base64 !== "string" ||
            att.base64.length === 0 ||
            att.base64.length > MAX_BASE64_CHARS_
          ) {
            continue;
          }
          var bytes = Utilities.base64Decode(att.base64);
          if (!bytes || bytes.length === 0 || bytes.length > MAX_FILE_BYTES_) {
            continue;
          }
          if (!verifyMagicBytes_(att.mimeType, bytes)) {
            continue;
          }
          var safeFileName = sanitizeAttachmentName_(att.fileName, att.field + "_" + f);
          var blob = Utilities.newBlob(bytes, att.mimeType, safeFileName);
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
      headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function(h) {
        return String(h);
      });
    } else {
      headers = Object.keys(data).filter(function(k) {
        return !hasOwn_(BLOCKED_KEYS_, k);
      }).slice(0, MAX_COLUMNS_);
      var sanitizedHeaders = headers.map(function(h) {
        return sanitizeCell_(h);
      });
      if (sanitizedHeaders.length > 0) {
        sheet.getRange(1, 1, 1, sanitizedHeaders.length)
          .setNumberFormat("@")
          .setValues([sanitizedHeaders])
          .setFontWeight("bold")
          .setBackground("#142562")
          .setFontColor("#ffffff");
        sheet.setFrozenRows(1);
      }
    }

    // Dynamically append any newly added schema columns (skipping blocked/prototype keys and enforcing column cap)
    var keys = Object.keys(data);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      if (hasOwn_(BLOCKED_KEYS_, key)) {
        continue;
      }
      if (headers.indexOf(key) === -1) {
        if (headers.length >= MAX_COLUMNS_) {
          continue;
        }
        headers.push(key);
        sheet.getRange(1, headers.length)
          .setNumberFormat("@")
          .setValue(sanitizeCell_(key))
          .setFontWeight("bold")
          .setBackground("#142562")
          .setFontColor("#ffffff");
      }
    }

    var newRow = headers.map(function(h) {
      return hasOwn_(data, h) ? sanitizeCell_(data[h]) : "";
    });

    var nextRow = sheet.getLastRow() + 1;
    if (newRow.length > 0) {
      var rowRange = sheet.getRange(nextRow, 1, 1, newRow.length);
      rowRange.setNumberFormat("@");
      rowRange.setValues([newRow]);
    }

    return ContentService.createTextOutput(JSON.stringify({
      result: "success",
      registration_id: data.registration_id || "RECORDED",
      sheet_name: sheetName,
      row: nextRow,
      drive_links: driveLinksMap
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log("ACTSmart webhook error: " + error);
    return ContentService.createTextOutput(JSON.stringify({
      result: "error",
      error: "Internal processing error"
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (hasLock) {
      lock.releaseLock();
    }
  }
}

function doGet() {
  return ContentService.createTextOutput("OK");
}
