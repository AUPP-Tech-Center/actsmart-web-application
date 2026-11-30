import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { ZodError } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { appendToGoogleSheet } from "@/lib/google-sheets";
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
const MAX_TOTAL_UPLOAD_BYTES = 35 * 1024 * 1024; // 35 MB total

function generateRegistrationId(track: "student" | "digital-startup"): string {
  const prefix = track === "student" ? "ACT-C3-STU" : "ACT-C3-DIG";
  const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
  const dateStamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `${prefix}-${dateStamp}-${randomChars}`;
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name);
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_");
  return cleaned.slice(0, 120) || "upload";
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
    // 1. IP extraction & Rate limiting
    const ip =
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
          const ext = path.extname(entry.name).toLowerCase();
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
                error: "Total uploaded files exceed the 35 MB request limit.",
              },
              { status: 400 }
            );
          }
          uploadedFileMap[key] = entry;
        }
      }

      // Bind verified uploaded filenames onto body so schema checks authentic uploads
      if (uploadedFileMap["registrationProof"]) {
        body.registrationProofFileName = uploadedFileMap["registrationProof"].name;
      } else {
        body.registrationProofFileName = "";
      }

      if (uploadedFileMap["pitchDeck"]) {
        body.pitchDeckFileName = uploadedFileMap["pitchDeck"].name;
      } else {
        body.pitchDeckFileName = "";
      }

      if (uploadedFileMap["businessModelCanvas"]) {
        body.businessModelCanvasFileName = uploadedFileMap["businessModelCanvas"].name;
      } else {
        body.businessModelCanvasFileName = "";
      }

      if (Array.isArray(body.teamMembers)) {
        body.teamMembers = body.teamMembers.map((member: Record<string, any>, idx: number) => {
          const cv = uploadedFileMap[`memberCv_${idx + 1}`];
          return {
            ...member,
            cvFileName: cv ? cv.name : "",
          };
        });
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

    // 4. Cloudflare Turnstile verification if secret key is present
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret && turnstileToken) {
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
            { success: false, error: "Security verification check failed. Please refresh." },
            { status: 403 }
          );
        }
      } catch (tErr) {
        console.warn("Turnstile verification skipped due to network:", tErr);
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

    // 7. Persist uploaded files atomically under data/uploads/<registrationId>/
    const savedUploads: Array<{
      field: string;
      originalName: string;
      storedPath: string;
      sizeBytes: number;
      mimeType: string;
    }> = [];

    const uploadKeys = Object.keys(uploadedFileMap);
    if (uploadKeys.length > 0) {
      const uploadDir = path.join(process.cwd(), "data", "uploads", registrationId);
      fs.mkdirSync(uploadDir, { recursive: true });

      for (const fieldKey of uploadKeys) {
        const file = uploadedFileMap[fieldKey];
        const safeName = `${fieldKey}_${sanitizeFileName(file.name)}`;
        const fullPath = path.join(uploadDir, safeName);
        const buffer = Buffer.from(await file.arrayBuffer());
        fs.writeFileSync(fullPath, buffer);

        savedUploads.push({
          field: fieldKey,
          originalName: file.name,
          storedPath: path.relative(process.cwd(), fullPath),
          sizeBytes: file.size,
          mimeType: file.type || "application/octet-stream",
        });
      }
    }

    // Strip honeypot before storage and attach verified upload records
    const { website_hp: _hp, ...cleanData } = validatedData;
    const recordData = {
      ...cleanData,
      ...(savedUploads.length > 0 ? { uploadedFiles: savedUploads } : {}),
    };

    // 8. Store in Google Sheets / Local Backup
    const sheetResult = await appendToGoogleSheet({
      registrationId,
      formType,
      cohortId,
      submittedAt,
      ipAddress: ip,
      data: recordData,
    });

    return NextResponse.json({
      success: true,
      registrationId,
      submittedAt,
      formType,
      cohortId,
      uploadedFileCount: savedUploads.length,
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
