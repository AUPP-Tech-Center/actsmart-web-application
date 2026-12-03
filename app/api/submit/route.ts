import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { appendToGoogleSheet, AttachmentPayload } from "@/lib/google-sheets";
import { StudentFormSchema } from "@/lib/validations/student-schema";
import { DigitalStartupFormSchema } from "@/lib/validations/digital-startup-schema";

const ALLOWED_COHORT_IDS = new Set(["cohort-3"]);

const ALLOWED_UPLOAD_FIELDS = new Set([
  "registrationProof",
  "pitchDeck",
  "businessModelCanvas",
  "memberCv_1",
  "memberCv_2",
  "memberCv_3",
  "memberCv_4",
]);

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

const ID_ALPHABET = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function generateRegistrationId(track: "student" | "digital-startup"): string {
  const prefix = track === "student" ? "ACT-C3-STU" : "ACT-C3-DIG";
  const randomBytes = new Uint8Array(8);
  crypto.getRandomValues(randomBytes);
  let randomChars = "";
  for (let i = 0; i < randomBytes.length; i++) {
    randomChars += ID_ALPHABET[randomBytes[i] % ID_ALPHABET.length];
  }
  const dateStamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `${prefix}-${dateStamp}-${randomChars}`;
}

function getFileExtension(name: string): string {
  const dotIdx = name.lastIndexOf(".");
  if (dotIdx === -1) return "";
  return name.slice(dotIdx).toLowerCase();
}

function sanitizeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() || "upload";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "");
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
    // FF D8 FF
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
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

function verifyRequestOrigin(req: NextRequest): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const origin = req.headers.get("origin");
  if (!origin) return true;

  const allowedOrigins = new Set<string>([req.nextUrl.origin]);
  const host = req.headers.get("host")?.trim();
  if (host) {
    allowedOrigins.add(`${req.nextUrl.protocol}//${host}`);
    allowedOrigins.add(`https://${host}`);
  }
  return allowedOrigins.has(origin);
}

export async function POST(req: NextRequest) {
  try {
    // 1. Origin / CSRF defense
    if (!verifyRequestOrigin(req)) {
      return NextResponse.json(
        { success: false, error: "Cross-origin requests are not allowed." },
        { status: 403 }
      );
    }

    // 2. Client IP extraction & edge-aware rate limit (Cloudflare binding + bounded fallback)
    const cfIp = req.headers.get("cf-connecting-ip")?.trim();
    const isProd = process.env.NODE_ENV === "production";
    const allowUnverified = process.env.ALLOW_UNVERIFIED_SUBMISSIONS === "true";
    const ip =
      cfIp ||
      (!isProd || allowUnverified
        ? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          req.headers.get("x-real-ip")?.trim()
        : undefined) ||
      "127.0.0.1";

    const rateResult = await checkRateLimit(ip, 10, 60 * 1000);
    if (!rateResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many submission attempts. Please wait a minute before trying again.",
        },
        {
          status: 429,
          headers: { "Retry-After": "60" },
        }
      );
    }

    // 3. Strict Content-Type & pre-parse Content-Length checks (prevents Worker OOM/CPU abuse)
    const contentType = (req.headers.get("content-type") || "").toLowerCase();
    const isMultipart = contentType.includes("multipart/form-data");
    const isJson = contentType.includes("application/json");

    if (!isMultipart && !isJson) {
      return NextResponse.json(
        { success: false, error: "Unsupported Content-Type." },
        { status: 415 }
      );
    }

    const rawContentLength = req.headers.get("content-length");
    if (rawContentLength) {
      const parsedLength = Number(rawContentLength);
      const maxAllowed = isMultipart ? MAX_MULTIPART_BODY_BYTES : MAX_JSON_BODY_BYTES;
      if (Number.isFinite(parsedLength) && parsedLength > maxAllowed) {
        return NextResponse.json(
          {
            success: false,
            error: isMultipart
              ? "Submission exceeds the 4 MB total file upload limit. For larger files, please paste a shareable Google Drive link instead."
              : "Submission payload is too large.",
          },
          { status: 413 }
        );
      }
    }

    // 4. Parse body safely (files are checked by key/extension/size only; buffers are NOT read yet)
    let body: Record<string, unknown> = {};
    const uploadedFileMap: Record<string, { file: File; ext: string }> = {};

    if (isMultipart) {
      let formData: FormData;
      try {
        formData = await req.formData();
      } catch {
        return NextResponse.json(
          { success: false, error: "Invalid multipart form submission." },
          { status: 400 }
        );
      }

      const rawPayload = formData.get("payload");
      if (typeof rawPayload !== "string" || rawPayload.length > MAX_JSON_BODY_BYTES) {
        return NextResponse.json(
          { success: false, error: "Invalid multipart submission payload." },
          { status: 400 }
        );
      }

      let parsedPayload: unknown;
      try {
        parsedPayload = JSON.parse(rawPayload);
      } catch {
        return NextResponse.json(
          { success: false, error: "Malformed JSON payload in form submission." },
          { status: 400 }
        );
      }

      if (!isPlainObject(parsedPayload)) {
        return NextResponse.json(
          { success: false, error: "Submission payload must be a JSON object." },
          { status: 400 }
        );
      }
      body = parsedPayload;

      let totalBytes = 0;
      for (const [key, entry] of formData.entries()) {
        if (key === "payload") continue;
        if (entry instanceof File && entry.size > 0) {
          if (!ALLOWED_UPLOAD_FIELDS.has(key)) {
            return NextResponse.json(
              { success: false, error: "Unexpected file upload field." },
              { status: 400 }
            );
          }
          const ext = getFileExtension(entry.name);
          if (!EXT_TO_MIME[ext]) {
            return NextResponse.json(
              {
                success: false,
                error: `Unsupported file type for "${sanitizeFileName(entry.name)}". Allowed direct uploads: PDF, PNG, JPG/JPEG (use a Google Drive link for other formats).`,
              },
              { status: 400 }
            );
          }
          if (entry.size > MAX_FILE_SIZE_BYTES) {
            return NextResponse.json(
              {
                success: false,
                error: `File "${sanitizeFileName(entry.name)}" exceeds the 2 MB direct upload limit. Please compress the file or paste a Google Drive link instead.`,
              },
              { status: 413 }
            );
          }
          totalBytes += entry.size;
          if (totalBytes > MAX_TOTAL_UPLOAD_BYTES) {
            return NextResponse.json(
              {
                success: false,
                error:
                  "Total uploaded files exceed the 4 MB limit. For larger files, please switch to a shareable Google Drive link.",
              },
              { status: 413 }
            );
          }
          uploadedFileMap[key] = { file: entry, ext };
        }
      }
    } else {
      const rawText = await req.text();
      if (rawText.length > MAX_JSON_BODY_BYTES) {
        return NextResponse.json(
          { success: false, error: "Submission payload is too large." },
          { status: 413 }
        );
      }
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          { success: false, error: "Malformed JSON request body." },
          { status: 400 }
        );
      }
      if (!isPlainObject(parsedJson)) {
        return NextResponse.json(
          { success: false, error: "Request body must be a JSON object." },
          { status: 400 }
        );
      }
      body = parsedJson;
    }

    // Bind verified uploaded filenames strictly from uploadedFileMap (prevents JSON spoofing of *FileName fields)
    body.registrationProofFileName = uploadedFileMap["registrationProof"]
      ? sanitizeFileName(uploadedFileMap["registrationProof"].file.name)
      : "";
    body.pitchDeckFileName = uploadedFileMap["pitchDeck"]
      ? sanitizeFileName(uploadedFileMap["pitchDeck"].file.name)
      : "";
    body.businessModelCanvasFileName = uploadedFileMap["businessModelCanvas"]
      ? sanitizeFileName(uploadedFileMap["businessModelCanvas"].file.name)
      : "";

    if (Array.isArray(body.teamMembers)) {
      body.teamMembers = body.teamMembers.map((member, idx) => {
        const entry = uploadedFileMap[`memberCv_${idx + 1}`];
        if (!isPlainObject(member)) return member;
        return {
          ...member,
          cvFileName: entry ? sanitizeFileName(entry.file.name) : "",
        };
      });
    }

    const { formType, cohortId = "cohort-3", turnstileToken, ...formData } = body;

    if (formType !== "student" && formType !== "digital-startup") {
      return NextResponse.json(
        { success: false, error: "Invalid registration track provided." },
        { status: 400 }
      );
    }

    if (typeof cohortId !== "string" || !ALLOWED_COHORT_IDS.has(cohortId)) {
      return NextResponse.json(
        { success: false, error: "Invalid cohort identifier provided." },
        { status: 400 }
      );
    }

    // 5. Honeypot check
    if (formData.website_hp && String(formData.website_hp).length > 0) {
      return NextResponse.json({
        success: true,
        registrationId: "ACT-C3-OK",
        message: "Registration received",
      });
    }

    // 6. Strict Cloudflare Turnstile verification (fails closed in production)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();

    if (!turnstileSecret && isProd && !allowUnverified) {
      console.error("TURNSTILE_SECRET_KEY is not configured in production.");
      return NextResponse.json(
        {
          success: false,
          error:
            "Human verification is temporarily unavailable. Please try again later or contact ACTSmart support.",
        },
        { status: 503 }
      );
    }

    if (turnstileSecret) {
      if (
        !turnstileToken ||
        typeof turnstileToken !== "string" ||
        turnstileToken.length > 2048
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Please complete the human verification check before submitting.",
          },
          { status: 403 }
        );
      }

      try {
        const verifyRes = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            signal: AbortSignal.timeout(10_000),
            body: `secret=${encodeURIComponent(turnstileSecret)}&response=${encodeURIComponent(
              turnstileToken
            )}&remoteip=${encodeURIComponent(ip)}`,
          }
        );
        const verifyData = (await verifyRes.json()) as {
          success?: boolean;
          hostname?: string;
        };
        if (!verifyData.success) {
          return NextResponse.json(
            {
              success: false,
              error:
                "Security verification failed or expired. Please verify again and resubmit.",
            },
            { status: 403 }
          );
        }

        const expectedHost = (req.headers.get("host") || req.nextUrl.host)
          .split(":")[0]
          .toLowerCase();
        if (
          isProd &&
          verifyData.hostname &&
          verifyData.hostname.toLowerCase() !== expectedHost
        ) {
          return NextResponse.json(
            {
              success: false,
              error: "Security verification hostname mismatch. Please reload and try again.",
            },
            { status: 403 }
          );
        }
      } catch {
        console.error("Turnstile verification request failed.");
        return NextResponse.json(
          {
            success: false,
            error: "Could not complete security verification. Please try again.",
          },
          { status: 502 }
        );
      }
    }

    // 7. Server-side Zod Validation (runs before reading binary file buffers)
    let validatedData: Record<string, unknown>;
    if (formType === "student") {
      const parsed = StudentFormSchema.safeParse(formData);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed. Please review the highlighted fields.",
            fieldErrors: formatZodErrors(parsed.error),
          },
          { status: 422 }
        );
      }
      validatedData = parsed.data;
    } else {
      const parsed = DigitalStartupFormSchema.safeParse(formData);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed. Please review the highlighted fields.",
            fieldErrors: formatZodErrors(parsed.error),
          },
          { status: 422 }
        );
      }
      validatedData = parsed.data;
    }

    // 8. Generate Cryptographically Random Registration ID
    const registrationId = generateRegistrationId(formType);
    const submittedAt = new Date().toISOString();

    // 9. Verify Magic Bytes & Process Uploaded Files (only after auth & schema pass)
    const uploadKeys = Object.keys(uploadedFileMap);
    const base64Attachments: AttachmentPayload[] = [];
    const savedUploadMeta: Array<{
      field: string;
      originalName: string;
      sizeBytes: number;
      mimeType: string;
      storedPath?: string;
    }> = [];

    const hasAppsScript = Boolean(
      process.env.GOOGLE_APPS_SCRIPT_URL?.trim().startsWith("https://")
    );

    if (uploadKeys.length > 0) {
      let localFs: typeof import("node:fs") | null = null;
      let localPath: typeof import("node:path") | null = null;
      let localUploadDir = "";

      if (!hasAppsScript) {
        try {
          localFs = await import("node:fs");
          localPath = await import("node:path");
          localUploadDir = localPath.resolve(
            process.cwd(),
            "data",
            "uploads",
            registrationId
          );
          localFs.mkdirSync(localUploadDir, { recursive: true });
        } catch {
          localFs = null;
          localPath = null;
        }
      }

      for (const fieldKey of uploadKeys) {
        const { file, ext } = uploadedFileMap[fieldKey];
        const safeBaseName = sanitizeFileName(file.name);
        const safeName = `${fieldKey}_${safeBaseName}`;
        const serverMime = EXT_TO_MIME[ext];
        const arrayBuf = await file.arrayBuffer();
        const bytes = new Uint8Array(arrayBuf);

        if (!verifyFileMagicBytes(ext, bytes)) {
          return NextResponse.json(
            {
              success: false,
              error: `Uploaded file "${safeBaseName}" does not match its declared ${ext.toUpperCase()} format.`,
            },
            { status: 400 }
          );
        }

        if (hasAppsScript) {
          base64Attachments.push({
            field: fieldKey,
            fileName: safeName,
            mimeType: serverMime,
            sizeBytes: file.size,
            base64: arrayBufferToBase64(arrayBuf),
          });
          savedUploadMeta.push({
            field: fieldKey,
            originalName: safeBaseName,
            sizeBytes: file.size,
            mimeType: serverMime,
          });
        } else if (localFs && localPath && localUploadDir) {
          const fullPath = localPath.resolve(localUploadDir, safeName);
          if (!fullPath.startsWith(`${localUploadDir}${localPath.sep}`)) {
            return NextResponse.json(
              { success: false, error: "Invalid upload destination path." },
              { status: 400 }
            );
          }
          localFs.writeFileSync(fullPath, bytes);
          savedUploadMeta.push({
            field: fieldKey,
            originalName: safeBaseName,
            storedPath: localPath.relative(process.cwd(), fullPath),
            sizeBytes: file.size,
            mimeType: serverMime,
          });
        }
      }
    }

    // Strip honeypot before storage and attach verified upload metadata
    const { website_hp: _hp, ...cleanData } = validatedData;
    const recordData = {
      ...cleanData,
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
      return NextResponse.json(
        {
          success: false,
          error:
            "We could not save your application to the registration sheet right now. Please try again shortly or contact ACTSmart support.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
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
    return NextResponse.json(
      {
        success: false,
        error:
          "An unexpected server error occurred. Please try again or contact ACTSmart support.",
      },
      { status: 500 }
    );
  }
}
