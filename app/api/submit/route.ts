import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { appendToGoogleSheet } from "@/lib/google-sheets";
import { StudentFormSchema } from "@/lib/validations/student-schema";
import { DigitalStartupFormSchema } from "@/lib/validations/digital-startup-schema";

function generateRegistrationId(track: "student" | "digital-startup"): string {
  const prefix = track === "student" ? "ACT-C3-STU" : "ACT-C3-DIG";
  const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
  const dateStamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `${prefix}-${dateStamp}-${randomChars}`;
}

export async function POST(req: NextRequest) {
  try {
    // 1. IP extraction & Rate limiting
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateResult = checkRateLimit(ip, 12, 60 * 1000);
    if (!rateResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many submission attempts. Please wait a minute before trying again.",
        },
        { status: 429 }
      );
    }

    // 2. Parse body
    const body = await req.json();
    const { formType, cohortId = "cohort-3", turnstileToken, ...formData } = body;

    if (!formType || (formType !== "student" && formType !== "digital-startup")) {
      return NextResponse.json(
        { success: false, error: "Invalid registration track provided." },
        { status: 400 }
      );
    }

    // 3. Honeypot check
    if (formData.website_hp && formData.website_hp.length > 0) {
      // Bot detected, silently reject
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
        const errors = parsed.error.flatten().fieldErrors;
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed. Please review the highlighted fields.",
            fieldErrors: errors,
          },
          { status: 422 }
        );
      }
      validatedData = parsed.data;
    } else {
      const parsed = DigitalStartupFormSchema.safeParse(formData);
      if (!parsed.success) {
        const errors = parsed.error.flatten().fieldErrors;
        return NextResponse.json(
          {
            success: false,
            error: "Validation failed. Please review the highlighted fields.",
            fieldErrors: errors,
          },
          { status: 422 }
        );
      }
      validatedData = parsed.data;
    }

    // 6. Generate Unique Registration ID
    const registrationId = generateRegistrationId(formType);
    const submittedAt = new Date().toISOString();

    // 7. Store in Google Sheets / Backup
    const sheetResult = await appendToGoogleSheet({
      registrationId,
      formType,
      cohortId,
      submittedAt,
      ipAddress: ip,
      data: validatedData,
    });

    return NextResponse.json({
      success: true,
      registrationId,
      submittedAt,
      formType,
      cohortId,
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
