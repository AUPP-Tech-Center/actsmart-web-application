import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { appendToGoogleSheet, AttachmentPayload } from "@/lib/google-sheets";
import { StudentFormSchema } from "@/lib/validations/student-schema";
import { DigitalStartupFormSchema } from "@/lib/validations/digital-startup-schema";

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".png",
  ".jpg",
  ".jpeg",
]);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_TOTAL_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB total (safe for Apps Script & Cloudflare Workers)

function generateRegistrationId(track: "student" | "digital-startup"): string {
  const prefix = track === "student" ? "ACT-C3-STU" : "ACT-C3-DIG";
  const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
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
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.slice(0, 120) || "upload";
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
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

export async function POST(req: NextRequest) {
  try {
    // 1. Client IP extraction (supports Cloudflare cf-connecting-ip + standard proxies) & rate limit
    const ip =
      req.headers.get("cf-connecting-ip")?.trim() ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateResult = checkRateLimit(ip, 15, 60 * 1000);
    if (!rateResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many submission attempts. Please wait a minute before trying again.",
        },
        { status: 429 }
      );
    }

    // 2. Parse body (supports both multipart/form-data and application/json)
    const contentType = req.headers.get("content-type") || "";
    let body: Record<string, any> = {};
    const uploadedFileMap: Record<string, File> = {};

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const rawPayload = formData.get("payload");
      if (typeof rawPayload !== "string") {
        return NextResponse.json(
          { success: false, error: "Invalid multipart submission payload." },
          { status: 400 }
        );
      }

      try {
        body = JSON.parse(rawPayload);
      } catch {
        return NextResponse.json(
          { success: false, error: "Malformed JSON payload in form submission." },
          { status: 400 }
        );
      }

      let totalBytes = 0;
      for (const [key, entry] of formData.entries()) {
        if (key === "payload") continue;
        if (entry instanceof File && entry.size > 0) {
          const ext = getFileExtension(entry.name);
          if (!ALLOWED_EXTENSIONS.has(ext)) {
            return NextResponse.json(
              {
                success: false,
                error: `Unsupported file type for "${entry.name}". Allowed: PDF, DOC/DOCX, PPT/PPTX, PNG, JPG.`,
              },
              { status: 400 }
            );
          }
          if (entry.size > MAX_FILE_SIZE_BYTES) {
            return NextResponse.json(
              {
                success: false,
                error: `File "${entry.name}" exceeds the 10 MB size limit.`,
              },
              { status: 400 }
            );
          }
          totalBytes += entry.size;
          if (totalBytes > MAX_TOTAL_UPLOAD_BYTES) {
            return NextResponse.json(
              {
                success: false,
                error: "Total uploaded files exceed the 25 MB limit. For larger decks, please switch to a Google Drive link.",
              },
              { status: 400 }
            );
          }
          uploadedFileMap[key] = entry;
        }
      }

      // Bind verified uploaded filenames onto body so schema checks authentic uploads
      body.registrationProofFileName = uploadedFileMap["registrationProof"]?.name || "";
      body.pitchDeckFileName = uploadedFileMap["pitchDeck"]?.name || "";
      body.businessModelCanvasFileName = uploadedFileMap["businessModelCanvas"]?.name || "";

      if (Array.isArray(body.teamMembers)) {
        body.teamMembers = body.teamMembers.map((member: Record<string, any>, idx: number) => ({
          ...member,
          cvFileName: uploadedFileMap[`memberCv_${idx + 1}`]?.name || "",
        }));
      }
    } else {
      body = await req.json();
    }

    const { formType, cohortId = "cohort-3", turnstileToken, ...formData } = body;

    if (!formType || (formType !== "student" && formType !== "digital-startup")) {
      return NextResponse.json(
        { success: false, error: "Invalid registration track provided." },
        { status: 400 }
      );
    }

    // 3. Honeypot check
    if (formData.website_hp && String(formData.website_hp).length > 0) {
      return NextResponse.json({
        success: true,
        registrationId: "ACT-C3-OK",
        message: "Registration received",
      });
    }

    // 4. Strict Cloudflare Turnstile verification whenever TURNSTILE_SECRET_KEY is configured
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (turnstileSecret) {
      if (!turnstileToken || typeof turnstileToken !== "string") {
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
            body: `secret=${encodeURIComponent(turnstileSecret)}&response=${encodeURIComponent(
              turnstileToken
            )}&remoteip=${encodeURIComponent(ip)}`,
          }
        );
        const verifyData = await verifyRes.json();
        if (!verifyData.success) {
          return NextResponse.json(
            {
              success: false,
              error: "Security verification failed or expired. Please verify again and resubmit.",
            },
            { status: 403 }
          );
        }
      } catch (tErr) {
        console.error("Turnstile verification request failed:", tErr);
        return NextResponse.json(
          {
            success: false,
            error: "Could not complete security verification. Please try again.",
          },
          { status: 502 }
        );
      }
    }

    // 5. Server-side Zod Validation
    let validatedData: Record<string, any>;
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

    // 6. Generate Unique Registration ID
    const registrationId = generateRegistrationId(formType);
    const submittedAt = new Date().toISOString();

    // 7. Process uploaded files (forward as base64 to Apps Script / Drive; save locally only in local fallback mode)
    const uploadKeys = Object.keys(uploadedFileMap);
    const base64Attachments: AttachmentPayload[] = [];
    const savedUploadMeta: Array<{
      field: string;
      originalName: string;
      sizeBytes: number;
      mimeType: string;
      storedPath?: string;
    }> = [];

    const hasAppsScript = Boolean(process.env.GOOGLE_APPS_SCRIPT_URL?.trim().startsWith("http"));

    if (uploadKeys.length > 0) {
      let localFs: typeof import("node:fs") | null = null;
      let localPath: typeof import("node:path") | null = null;
      let localUploadDir = "";

      if (!hasAppsScript) {
        try {
          localFs = await import("node:fs");
          localPath = await import("node:path");
          localUploadDir = localPath.join(process.cwd(), "data", "uploads", registrationId);
          localFs.mkdirSync(localUploadDir, { recursive: true });
        } catch {
          // Running in serverless/Cloudflare runtime without local filesystem
          localFs = null;
          localPath = null;
        }
      }

      for (const fieldKey of uploadKeys) {
        const file = uploadedFileMap[fieldKey];
        const safeName = `${fieldKey}_${sanitizeFileName(file.name)}`;
        const arrayBuf = await file.arrayBuffer();

        if (hasAppsScript) {
          base64Attachments.push({
            field: fieldKey,
            fileName: safeName,
            mimeType: file.type || "application/octet-stream",
            sizeBytes: file.size,
            base64: arrayBufferToBase64(arrayBuf),
          });
          savedUploadMeta.push({
            field: fieldKey,
            originalName: file.name,
            sizeBytes: file.size,
            mimeType: file.type || "application/octet-stream",
          });
        } else if (localFs && localPath && localUploadDir) {
          const fullPath = localPath.join(localUploadDir, safeName);
          localFs.writeFileSync(fullPath, new Uint8Array(arrayBuf));
          savedUploadMeta.push({
            field: fieldKey,
            originalName: file.name,
            storedPath: localPath.relative(process.cwd(), fullPath),
            sizeBytes: file.size,
            mimeType: file.type || "application/octet-stream",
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

    // 8. Store in Google Sheets (+ Drive) or local dev fallback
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
      sheetName: sheetResult.sheetName,
      uploadedFileCount: savedUploadMeta.length,
      storageMethod: sheetResult.method,
      message: "Application submitted successfully!",
    });
  } catch (error: any) {
    console.error("Submission API internal error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "An unexpected server error occurred. Please try again or contact ACTSmart support.",
      },
      { status: 500 }
    );
  }
}
