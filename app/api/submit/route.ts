import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  appendToGoogleSheet,
  AttachmentPayload,
  isValidAppsScriptUrl,
} from "@/lib/google-sheets";
import { StudentFormSchema } from "@/lib/validations/student-schema";
import { DigitalStartupFormSchema } from "@/lib/validations/digital-startup-schema";

const ALLOWED_COHORT_IDS = new Set(["cohort-3"]);

const UPLOAD_FIELD_ALLOWED_EXTS: Record<string, ReadonlySet<string>> = {
  registrationProof: new Set([".pdf", ".png", ".jpg", ".jpeg"]),
  businessModelCanvas: new Set([".pdf", ".png", ".jpg", ".jpeg"]),
  pitchDeck: new Set([".pdf"]),
  memberCv_1: new Set([".pdf"]),
  memberCv_2: new Set([".pdf"]),
  memberCv_3: new Set([".pdf"]),
  memberCv_4: new Set([".pdf"]),
};

const EXT_TO_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

// Tuned for Cloudflare Workers Free Tier (10 ms CPU / 128 MB isolate RAM)
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB per file
const MAX_TOTAL_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB total
const MAX_JSON_BODY_BYTES = 512 * 1024; // 512 KB
const MAX_MULTIPART_BODY_BYTES = 5 * 1024 * 1024; // 5 MB including form payload & boundaries
const MAX_MULTIPART_ENTRIES = 20;

const ID_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // 32 chars (256 % 32 === 0, zero modulo bias)
const HOST_HEADER_RE =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*)(?::\d{1,5})?$/i;

function jsonResponse(
  body: unknown,
  status: number = 200,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      ...extraHeaders,
    },
  });
}

function generateRegistrationId(track: "student" | "digital-startup"): string {
  const prefix = track === "student" ? "ACT-C3-STU" : "ACT-C3-DIG";
  const randomBytes = new Uint8Array(8);
  crypto.getRandomValues(randomBytes);
  let randomChars = "";
  for (let i = 0; i < randomBytes.length; i++) {
    randomChars += ID_ALPHABET[randomBytes[i] & 31];
  }
  const dateStamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `${prefix}-${dateStamp}-${randomChars}`;
}

function getFileExtension(name: string): string {
  const dotIdx = name.lastIndexOf(".");
  if (dotIdx === -1) return "";
  return name.slice(dotIdx).toLowerCase();
}

function sanitizeFileName(name: string, expectedExt?: string): string {
  const base = name.split(/[\\/]/).pop() || "upload";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "");
  if (expectedExt && cleaned.toLowerCase().endsWith(expectedExt.toLowerCase())) {
    const stem = cleaned.slice(0, cleaned.length - expectedExt.length);
    const maxStemLen = Math.max(1, 100 - expectedExt.length);
    const safeStem = stem.slice(0, maxStemLen) || "upload";
    return `${safeStem}${expectedExt.toLowerCase()}`;
  }
  return cleaned.slice(0, 100) || "upload";
}

function verifyFileMagicBytes(ext: string, bytes: Uint8Array): boolean {
  if (ext === ".pdf") {
    // %PDF-
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }
  if (ext === ".png") {
    // 89 50 4E 47 0D 0A 1A 0A
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    // FF D8 FF followed by valid JPEG marker byte
    if (
      bytes.length < 4 ||
      bytes[0] !== 0xff ||
      bytes[1] !== 0xd8 ||
      bytes[2] !== 0xff
    ) {
      return false;
    }
    const marker = bytes[3];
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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(buffer).toString("base64");
  }
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function formatZodErrors(error: ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const topKey = String(issue.path[0] || "form");
    let message = issue.message;

    if (issue.path.length >= 3 && typeof issue.path[1] === "number") {
      const idx = issue.path[1] + 1;
      const subField = String(issue.path[2]);
      if (topKey === "teamMembers") {
        message = `Team Member ${idx} (${subField}): ${issue.message}`;
      } else if (topKey === "members") {
        message = `Member ${idx} (${subField}): ${issue.message}`;
      } else if (topKey === "references") {
        message = `Reference ${idx} (${subField}): ${issue.message}`;
      }
    }

    if (!fieldErrors[topKey]) {
      fieldErrors[topKey] = [];
    }
    if (!fieldErrors[topKey].includes(message)) {
      fieldErrors[topKey].push(message);
    }
  }

  return fieldErrors;
}

function isLocalHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
}

function getAllowedOrigins(req: NextRequest, isProd: boolean): Set<string> {
  const allowed = new Set<string>();
  const envOrigins = process.env.ALLOWED_ORIGINS?.trim();

  if (envOrigins) {
    for (const raw of envOrigins.split(",")) {
      const candidate = raw.trim();
      if (!candidate) continue;
      try {
        allowed.add(new URL(candidate).origin);
      } catch {
        // Ignore malformed entry
      }
    }
    if (allowed.size > 0) {
      if (!isProd) {
        allowed.add(req.nextUrl.origin);
      }
      return allowed;
    }
  }

  if (!isProd || req.nextUrl.protocol === "https:" || isLocalHostname(req.nextUrl.hostname)) {
    allowed.add(req.nextUrl.origin);
  } else {
    allowed.add(`https://${req.nextUrl.host}`);
  }

  const rawHost = req.headers.get("host")?.trim();
  if (rawHost && HOST_HEADER_RE.test(rawHost)) {
    const hostWithoutPort = rawHost.split(":")[0].toLowerCase();
    allowed.add(`https://${rawHost}`);
    if (!isProd || isLocalHostname(hostWithoutPort)) {
      allowed.add(`http://${rawHost}`);
      allowed.add(`${req.nextUrl.protocol}//${rawHost}`);
    }
  }

  return allowed;
}

function getAllowedHostnames(allowedOrigins: Set<string>): Set<string> {
  const hosts = new Set<string>();
  for (const orig of allowedOrigins) {
    try {
      hosts.add(new URL(orig).hostname.toLowerCase());
    } catch {
      // ignore
    }
  }
  return hosts;
}

function verifyRequestOrigin(req: NextRequest, allowedOrigins: Set<string>): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const origin = req.headers.get("origin")?.trim();
  if (origin) {
    return allowedOrigins.has(origin);
  }

  const referer = req.headers.get("referer")?.trim();
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return allowedOrigins.has(refOrigin);
    } catch {
      return false;
    }
  }

  return true;
}

async function readBoundedBody(
  req: NextRequest,
  maxBytes: number
): Promise<{ bytes: Uint8Array } | { error: "invalid-length" | "too-large" }> {
  const rawContentLength = req.headers.get("content-length");
  if (rawContentLength !== null) {
    const trimmed = rawContentLength.trim();
    if (!/^\d+$/.test(trimmed)) {
      return { error: "invalid-length" };
    }
    const parsedLength = Number(trimmed);
    if (!Number.isSafeInteger(parsedLength) || parsedLength > maxBytes) {
      return { error: "too-large" };
    }
  }

  if (!req.body) {
    return { bytes: new Uint8Array(0) };
  }

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value || value.byteLength === 0) continue;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      try {
        await reader.cancel();
      } catch {
        // ignore cancel error
      }
      return { error: "too-large" };
    }
    chunks.push(value);
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { bytes: combined };
}

function minimizeRecordData(
  formType: "student" | "digital-startup",
  cleanData: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...cleanData };

  if (formType === "student") {
    if (out.disabilityStatus !== "Yes") {
      delete out.disabilityTypes;
      delete out.disabilityTypeOther;
    } else if (
      Array.isArray(out.disabilityTypes) &&
      !out.disabilityTypes.includes("Other")
    ) {
      delete out.disabilityTypeOther;
    }

    if (out.joinedBefore !== "Yes") delete out.joinedBeforeDetail;
    if (out.university !== "Other") delete out.universityOther;
    if (out.yearOfStudy !== "Other") delete out.yearOfStudyOther;
    if (out.startupRole !== "Other") delete out.startupRoleOther;
    if (out.industryInterest !== "Other") delete out.industryInterestOther;
    if (out.hasCurrentPrograms !== "Yes") delete out.currentProgramsDetail;
    if (out.hasPastPrograms !== "Yes") delete out.pastProgramsDetail;
    if (
      Array.isArray(out.hearAbout) &&
      !out.hearAbout.includes("Other")
    ) {
      delete out.hearAboutOther;
    }

    if (out.registrationType === "Individual") {
      if (out.openToMatch !== "Yes") delete out.matchSkillsNeeded;
      for (const teamKey of [
        "revenueModel",
        "teamProgress",
        "whyJoinTeam",
        "whySelectTeam",
        "businessPlanUrl",
        "teamName",
        "teamSize",
        "teamOrigin",
        "teamSkillsGaps",
        "teamCommitted",
        "hoursPerWeek",
        "members",
      ]) {
        delete out[teamKey];
      }
    } else if (out.registrationType === "Team") {
      delete out.openToMatch;
      delete out.matchSkillsNeeded;
      delete out.programGoals;

      if (Array.isArray(out.members)) {
        out.members = out.members.map((m) => {
          if (!isPlainObject(m)) return m;
          const memberCopy: Record<string, unknown> = { ...m };
          if (memberCopy.university !== "Other") delete memberCopy.universityOther;
          if (memberCopy.yearOfStudy !== "Other") delete memberCopy.yearOfStudyOther;
          if (memberCopy.role !== "Other") delete memberCopy.roleOther;
          if (memberCopy.hasCurrentPrograms !== "Yes") {
            delete memberCopy.currentProgramsDetail;
          }
          if (memberCopy.hasPastPrograms !== "Yes") {
            delete memberCopy.pastProgramsDetail;
          }
          if (memberCopy.disabilityStatus !== "Yes") {
            delete memberCopy.disabilityTypes;
            delete memberCopy.disabilityTypeOther;
          } else if (
            Array.isArray(memberCopy.disabilityTypes) &&
            !memberCopy.disabilityTypes.includes("Other")
          ) {
            delete memberCopy.disabilityTypeOther;
          }
          return memberCopy;
        });
      }
    }
  } else {
    if (out.industry !== "Other") delete out.industryOther;
    if (
      typeof out.registrationStatus === "string" &&
      !out.registrationStatus.startsWith("Registered")
    ) {
      delete out.registrationDetail;
    }
    if (out.registrationStatus === "Not registered yet") {
      delete out.registrationProofFileName;
      delete out.registrationProofLink;
    }
    if (out.operatingLocation !== "Other") delete out.operatingLocationOther;
    if (out.targetMarket !== "Other") delete out.targetMarketOther;
    if (
      Array.isArray(out.technologiesUsed) &&
      !out.technologiesUsed.includes("Other")
    ) {
      delete out.technologiesOther;
    }
    if (
      Array.isArray(out.otherFunding) &&
      !out.otherFunding.includes("Other")
    ) {
      delete out.otherFundingDetail;
    }
    if (out.hasPastPrograms !== "Yes") delete out.pastProgramsDetail;
    if (out.hasCurrentPrograms !== "Yes") delete out.currentProgramsDetail;
    if (
      Array.isArray(out.hearAbout) &&
      !out.hearAbout.includes("Other")
    ) {
      delete out.hearAboutOther;
    }
  }

  return out;
}

export async function POST(req: NextRequest) {
  try {
    const isProd = process.env.NODE_ENV === "production";
    const allowUnverified = process.env.ALLOW_UNVERIFIED_SUBMISSIONS === "true";
    if (isProd && allowUnverified) {
      console.warn("ALLOW_UNVERIFIED_SUBMISSIONS=true is active in production mode.");
    }

    // 1. Origin / CSRF defense
    const allowedOrigins = getAllowedOrigins(req, isProd);
    if (!verifyRequestOrigin(req, allowedOrigins)) {
      return jsonResponse(
        { success: false, error: "Cross-origin requests are not allowed." },
        403
      );
    }

    // 2. Client IP extraction & edge-aware rate limit (Cloudflare binding + bounded fallback)
    const cfIp = req.headers.get("cf-connecting-ip")?.trim();
    const fallbackIp =
      !isProd || allowUnverified
        ? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          req.headers.get("x-real-ip")?.trim()
        : undefined;
    const rawIp = cfIp || fallbackIp;
    const ip = rawIp || "127.0.0.1";
    const hasRealClientIp = Boolean(rawIp && !isLocalHostname(rawIp));

    const rateResult = await checkRateLimit(ip, 10, 60 * 1000);
    if (!rateResult.success) {
      const retryAfterSec = Math.max(
        1,
        Math.min(60, Math.ceil((rateResult.resetTime - Date.now()) / 1000))
      );
      return jsonResponse(
        {
          success: false,
          error: "Too many submission attempts. Please wait a minute before trying again.",
        },
        429,
        { "Retry-After": String(retryAfterSec) }
      );
    }

    // 3. Strict Content-Type & streaming byte-bounded body read (prevents Worker OOM/CPU abuse)
    const rawContentType = req.headers.get("content-type") || "";
    const contentType = rawContentType.toLowerCase();
    const isMultipart = contentType.includes("multipart/form-data");
    const isJson = contentType.includes("application/json");

    if (!isMultipart && !isJson) {
      return jsonResponse(
        { success: false, error: "Unsupported Content-Type." },
        415
      );
    }

    const maxAllowedBytes = isMultipart ? MAX_MULTIPART_BODY_BYTES : MAX_JSON_BODY_BYTES;
    const bounded = await readBoundedBody(req, maxAllowedBytes);
    if ("error" in bounded) {
      if (bounded.error === "invalid-length") {
        return jsonResponse(
          { success: false, error: "Invalid Content-Length header." },
          400
        );
      }
      return jsonResponse(
        {
          success: false,
          error: isMultipart
            ? "Submission exceeds the 4 MB total file upload limit. For larger files, please paste a shareable Google Drive link instead."
            : "Submission payload is too large.",
        },
        413
      );
    }

    // 4. Parse body safely (files are checked by key/extension/size only; buffers are NOT read yet)
    let body: Record<string, unknown> = {};
    const uploadedFileMap: Record<string, { file: File; ext: string }> = {};

    if (isMultipart) {
      let formData: FormData;
      try {
        formData = await new Response(bounded.bytes.buffer as ArrayBuffer, {
          headers: { "content-type": rawContentType },
        }).formData();
      } catch {
        return jsonResponse(
          { success: false, error: "Invalid multipart form submission." },
          400
        );
      }

      let rawPayload: string | null = null;
      let totalBytes = 0;
      let entryCount = 0;

      for (const [key, entry] of formData.entries()) {
        entryCount += 1;
        if (entryCount > MAX_MULTIPART_ENTRIES) {
          return jsonResponse(
            { success: false, error: "Too many multipart form fields." },
            400
          );
        }

        if (key === "payload") {
          if (rawPayload !== null || typeof entry !== "string" || entry.length > MAX_JSON_BODY_BYTES) {
            return jsonResponse(
              { success: false, error: "Invalid multipart submission payload." },
              400
            );
          }
          rawPayload = entry;
          continue;
        }

        if (!(entry instanceof File)) {
          return jsonResponse(
            { success: false, error: "Unexpected multipart form field." },
            400
          );
        }

        if (!Object.prototype.hasOwnProperty.call(UPLOAD_FIELD_ALLOWED_EXTS, key)) {
          return jsonResponse(
            { success: false, error: "Unexpected file upload field." },
            400
          );
        }

        if (entry.size === 0) {
          return jsonResponse(
            {
              success: false,
              error: `Uploaded file "${sanitizeFileName(entry.name)}" is empty.`,
            },
            400
          );
        }

        if (Object.prototype.hasOwnProperty.call(uploadedFileMap, key)) {
          return jsonResponse(
            { success: false, error: "Duplicate file upload field." },
            400
          );
        }

        const ext = getFileExtension(entry.name);
        const allowedExts = UPLOAD_FIELD_ALLOWED_EXTS[key];
        if (!EXT_TO_MIME[ext] || !allowedExts.has(ext)) {
          const allowedLabel = Array.from(allowedExts)
            .map((e) => e.slice(1).toUpperCase())
            .join(", ");
          return jsonResponse(
            {
              success: false,
              error: `Unsupported file type for "${sanitizeFileName(entry.name)}". Allowed for this field: ${allowedLabel} (use a Google Drive link for other formats).`,
            },
            400
          );
        }

        if (entry.size > MAX_FILE_SIZE_BYTES) {
          return jsonResponse(
            {
              success: false,
              error: `File "${sanitizeFileName(entry.name, ext)}" exceeds the 2 MB direct upload limit. Please compress the file or paste a Google Drive link instead.`,
            },
            413
          );
        }

        totalBytes += entry.size;
        if (totalBytes > MAX_TOTAL_UPLOAD_BYTES) {
          return jsonResponse(
            {
              success: false,
              error:
                "Total uploaded files exceed the 4 MB limit. For larger files, please switch to a shareable Google Drive link.",
            },
            413
          );
        }

        uploadedFileMap[key] = { file: entry, ext };
      }

      if (rawPayload === null) {
        return jsonResponse(
          { success: false, error: "Invalid multipart submission payload." },
          400
        );
      }

      let parsedPayload: unknown;
      try {
        parsedPayload = JSON.parse(rawPayload);
      } catch {
        return jsonResponse(
          { success: false, error: "Malformed JSON payload in form submission." },
          400
        );
      }

      if (!isPlainObject(parsedPayload)) {
        return jsonResponse(
          { success: false, error: "Submission payload must be a JSON object." },
          400
        );
      }
      body = parsedPayload;
    } else {
      let rawText: string;
      try {
        rawText = new TextDecoder("utf-8", { fatal: true }).decode(bounded.bytes);
      } catch {
        return jsonResponse(
          { success: false, error: "Request body contains invalid UTF-8." },
          400
        );
      }

      if (rawText.length > MAX_JSON_BODY_BYTES) {
        return jsonResponse(
          { success: false, error: "Submission payload is too large." },
          413
        );
      }
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        return jsonResponse(
          { success: false, error: "Malformed JSON request body." },
          400
        );
      }
      if (!isPlainObject(parsedJson)) {
        return jsonResponse(
          { success: false, error: "Request body must be a JSON object." },
          400
        );
      }
      body = parsedJson;
    }

    // Bind verified uploaded filenames strictly from uploadedFileMap (prevents JSON spoofing of *FileName fields)
    body.registrationProofFileName = uploadedFileMap["registrationProof"]
      ? sanitizeFileName(
          uploadedFileMap["registrationProof"].file.name,
          uploadedFileMap["registrationProof"].ext
        )
      : "";
    body.pitchDeckFileName = uploadedFileMap["pitchDeck"]
      ? sanitizeFileName(
          uploadedFileMap["pitchDeck"].file.name,
          uploadedFileMap["pitchDeck"].ext
        )
      : "";
    body.businessModelCanvasFileName = uploadedFileMap["businessModelCanvas"]
      ? sanitizeFileName(
          uploadedFileMap["businessModelCanvas"].file.name,
          uploadedFileMap["businessModelCanvas"].ext
        )
      : "";

    if (Array.isArray(body.teamMembers)) {
      body.teamMembers = body.teamMembers.map((member, idx) => {
        const entry = uploadedFileMap[`memberCv_${idx + 1}`];
        if (!isPlainObject(member)) return member;
        return {
          ...member,
          cvFileName: entry ? sanitizeFileName(entry.file.name, entry.ext) : "",
        };
      });
    }

    const { formType, cohortId = "cohort-3", turnstileToken, ...formData } = body;

    if (formType !== "student" && formType !== "digital-startup") {
      return jsonResponse(
        { success: false, error: "Invalid registration track provided." },
        400
      );
    }

    if (typeof cohortId !== "string" || !ALLOWED_COHORT_IDS.has(cohortId)) {
      return jsonResponse(
        { success: false, error: "Invalid cohort identifier provided." },
        400
      );
    }

    if (formType === "student" && Object.keys(uploadedFileMap).length > 0) {
      return jsonResponse(
        {
          success: false,
          error: "File uploads are not supported for the Student Startup form.",
        },
        400
      );
    }

    // 5. Honeypot check
    if (formData.website_hp && String(formData.website_hp).length > 0) {
      return jsonResponse({
        success: true,
        registrationId: "ACT-C3-OK",
        message: "Registration received",
      });
    }

    // 6. Strict Cloudflare Turnstile verification (fails closed in production)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();

    if (!turnstileSecret && isProd && !allowUnverified) {
      console.error("TURNSTILE_SECRET_KEY is not configured in production.");
      return jsonResponse(
        {
          success: false,
          error:
            "Human verification is temporarily unavailable. Please try again later or contact ACTSmart support.",
        },
        503
      );
    }

    if (turnstileSecret) {
      if (
        !turnstileToken ||
        typeof turnstileToken !== "string" ||
        turnstileToken.length > 2048
      ) {
        return jsonResponse(
          {
            success: false,
            error: "Please complete the human verification check before submitting.",
          },
          403
        );
      }

      try {
        const params = new URLSearchParams({
          secret: turnstileSecret,
          response: turnstileToken,
        });
        if (hasRealClientIp) {
          params.set("remoteip", ip);
        }

        const verifyRes = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            signal: AbortSignal.timeout(10_000),
            body: params.toString(),
          }
        );

        if (!verifyRes.ok) {
          console.error(`Turnstile verification HTTP error (${verifyRes.status}).`);
          return jsonResponse(
            {
              success: false,
              error: "Could not complete security verification. Please try again.",
            },
            502
          );
        }

        const verifyData = (await verifyRes.json()) as {
          success?: boolean;
          hostname?: string;
          action?: string;
        };
        if (!verifyData.success) {
          return jsonResponse(
            {
              success: false,
              error:
                "Security verification failed or expired. Please verify again and resubmit.",
            },
            403
          );
        }

        if (isProd && !allowUnverified) {
          const allowedHostnames = getAllowedHostnames(allowedOrigins);
          const verifiedHost = verifyData.hostname?.toLowerCase();
          if (!verifiedHost || !allowedHostnames.has(verifiedHost)) {
            return jsonResponse(
              {
                success: false,
                error: "Security verification hostname mismatch. Please reload and try again.",
              },
              403
            );
          }

          if (verifyData.action !== "application_submit") {
            return jsonResponse(
              {
                success: false,
                error: "Security verification action mismatch. Please reload and try again.",
              },
              403
            );
          }
        }
      } catch {
        console.error("Turnstile verification request failed.");
        return jsonResponse(
          {
            success: false,
            error: "Could not complete security verification. Please try again.",
          },
          502
        );
      }
    }

    // 7. Server-side Zod Validation (runs before reading binary file buffers)
    let validatedData: Record<string, unknown>;
    if (formType === "student") {
      const parsed = StudentFormSchema.safeParse(formData);
      if (!parsed.success) {
        return jsonResponse(
          {
            success: false,
            error: "Validation failed. Please review the highlighted fields.",
            fieldErrors: formatZodErrors(parsed.error),
          },
          422
        );
      }
      validatedData = parsed.data;
    } else {
      const parsed = DigitalStartupFormSchema.safeParse(formData);
      if (!parsed.success) {
        return jsonResponse(
          {
            success: false,
            error: "Validation failed. Please review the highlighted fields.",
            fieldErrors: formatZodErrors(parsed.error),
          },
          422
        );
      }
      validatedData = parsed.data;

      const teamSize = Number(validatedData.teamSize || 0);
      for (const key of Object.keys(uploadedFileMap)) {
        if (key.startsWith("memberCv_")) {
          const idx = Number(key.slice("memberCv_".length));
          if (!Number.isInteger(idx) || idx < 1 || idx > teamSize) {
            return jsonResponse(
              {
                success: false,
                error: "Uploaded CV field does not match declared team size.",
              },
              400
            );
          }
        }
      }

      if (validatedData.registrationStatus === "Not registered yet") {
        delete uploadedFileMap["registrationProof"];
      }
    }

    // 8. Generate Cryptographically Random Registration ID
    const registrationId = generateRegistrationId(formType);
    const submittedAt = new Date().toISOString();

    // 9. Atomically verify magic bytes for all uploaded files BEFORE any persistence
    const uploadKeys = Object.keys(uploadedFileMap);
    const verifiedUploads: Array<{
      fieldKey: string;
      safeBaseName: string;
      safeName: string;
      serverMime: string;
      sizeBytes: number;
      arrayBuf: ArrayBuffer;
      bytes: Uint8Array;
    }> = [];

    for (const fieldKey of uploadKeys) {
      const { file, ext } = uploadedFileMap[fieldKey];
      const safeBaseName = sanitizeFileName(file.name, ext);
      const safeName = `${fieldKey}_${safeBaseName}`;
      const serverMime = EXT_TO_MIME[ext];
      const arrayBuf = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuf);

      if (!verifyFileMagicBytes(ext, bytes)) {
        return jsonResponse(
          {
            success: false,
            error: `Uploaded file "${safeBaseName}" does not match its declared ${ext.toUpperCase()} format.`,
          },
          400
        );
      }

      verifiedUploads.push({
        fieldKey,
        safeBaseName,
        safeName,
        serverMime,
        sizeBytes: file.size,
        arrayBuf,
        bytes,
      });
    }

    const base64Attachments: AttachmentPayload[] = [];
    const savedUploadMeta: Array<{
      field: string;
      originalName: string;
      sizeBytes: number;
      mimeType: string;
      storedPath?: string;
    }> = [];

    const hasAppsScript = isValidAppsScriptUrl(process.env.GOOGLE_APPS_SCRIPT_URL);
    let localFs: typeof import("node:fs") | null = null;
    let localUploadDir = "";

    if (verifiedUploads.length > 0) {
      if (hasAppsScript) {
        for (const item of verifiedUploads) {
          base64Attachments.push({
            field: item.fieldKey,
            fileName: item.safeName,
            mimeType: item.serverMime,
            sizeBytes: item.sizeBytes,
            base64: arrayBufferToBase64(item.arrayBuf),
          });
          savedUploadMeta.push({
            field: item.fieldKey,
            originalName: item.safeBaseName,
            sizeBytes: item.sizeBytes,
            mimeType: item.serverMime,
          });
        }
      } else if (!isProd || allowUnverified) {
        try {
          localFs = await import("node:fs");
          const localPath = await import("node:path");
          localUploadDir = localPath.resolve(
            process.cwd(),
            "data",
            "uploads",
            registrationId
          );
          localFs.mkdirSync(localUploadDir, { recursive: true, mode: 0o700 });

          for (const item of verifiedUploads) {
            const fullPath = localPath.resolve(localUploadDir, item.safeName);
            if (!fullPath.startsWith(`${localUploadDir}${localPath.sep}`)) {
              localFs.rmSync(localUploadDir, { recursive: true, force: true });
              return jsonResponse(
                { success: false, error: "Invalid upload destination path." },
                400
              );
            }
            localFs.writeFileSync(fullPath, item.bytes, { mode: 0o600 });
            savedUploadMeta.push({
              field: item.fieldKey,
              originalName: item.safeBaseName,
              storedPath: localPath.relative(process.cwd(), fullPath),
              sizeBytes: item.sizeBytes,
              mimeType: item.serverMime,
            });
          }
        } catch {
          if (localFs && localUploadDir) {
            try {
              localFs.rmSync(localUploadDir, { recursive: true, force: true });
            } catch {
              // ignore cleanup failure
            }
          }
          localFs = null;
          localUploadDir = "";
        }
      }
    }

    // Strip honeypot + cross-track/stale fields before storage and attach verified upload metadata
    const { website_hp: _hp, ...cleanData } = validatedData;
    const minimizedData = minimizeRecordData(formType, cleanData);
    const recordData = {
      ...minimizedData,
      ...(savedUploadMeta.length > 0 ? { uploadedFiles: savedUploadMeta } : {}),
    };

    // 10. Store in Google Sheets (+ Drive) or local dev fallback
    const sheetResult = await appendToGoogleSheet({
      registrationId,
      formType,
      cohortId,
      submittedAt,
      ipAddress: ip,
      data: recordData,
      base64Attachments,
    });

    if (!sheetResult.success) {
      if (localFs && localUploadDir) {
        try {
          localFs.rmSync(localUploadDir, { recursive: true, force: true });
        } catch {
          // ignore cleanup failure
        }
      }
      return jsonResponse(
        {
          success: false,
          error:
            "We could not save your application to the registration sheet right now. Please try again shortly or contact ACTSmart support.",
        },
        502
      );
    }

    return jsonResponse({
      success: true,
      registrationId,
      submittedAt,
      formType,
      cohortId,
      uploadedFileCount: savedUploadMeta.length,
      message: "Application submitted successfully!",
    });
  } catch (error: unknown) {
    const errName = error instanceof Error ? error.name : "UnknownError";
    console.error(`Submission API internal error (${errName}).`);
    return jsonResponse(
      {
        success: false,
        error:
          "An unexpected server error occurred. Please try again or contact ACTSmart support.",
      },
      500
    );
  }
}
