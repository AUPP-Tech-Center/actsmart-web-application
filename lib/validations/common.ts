import { z } from "zod";

export const CONTROL_CHAR_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
export const CONTROL_CHAR_GLOBAL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHAR_GLOBAL_RE, "");
}

export function hasControlChars(value: string): boolean {
  return CONTROL_CHAR_RE.test(value);
}

export function wordCount(text: string | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const DNS_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD_LABEL_RE = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;

function isPublicDomainHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (!host || host.length > 253) return false;
  if (host.startsWith("[") || host.includes(":")) return false;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    return false;
  }
  if (/^\d+(\.\d+)*$/.test(host)) {
    return false;
  }
  if (host.startsWith(".") || host.endsWith(".") || host.includes("..")) {
    return false;
  }
  const labels = host.split(".");
  if (labels.length < 2) return false;
  for (let i = 0; i < labels.length; i++) {
    if (!DNS_LABEL_RE.test(labels[i])) return false;
  }
  return TLD_LABEL_RE.test(labels[labels.length - 1]);
}

/**
 * Strictly allows only http:// or https:// URLs with a valid public domain hostname
 * and no embedded credentials (blocks javascript:, data:, file:, loopback/private/metadata IPs, etc.).
 */
export function isValidHttpUrl(raw: string): boolean {
  if (!raw || raw.length > 2048 || /[\s\u0000-\u001F\u007F]/.test(raw)) {
    return false;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    if (!isPublicDomainHost(parsed.hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function requiredHttpUrl(message: string) {
  return z
    .string()
    .trim()
    .min(1, message)
    .max(2048, "URL must be 2048 characters or fewer")
    .refine(isValidHttpUrl, { message });
}

export const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048, "URL must be 2048 characters or fewer")
  .refine((val) => !val || isValidHttpUrl(val), {
    message: "Please enter a valid URL starting with http:// or https://",
  })
  .optional();

export function allowedString(allowed: readonly string[], message: string) {
  const allowSet = new Set(allowed);
  return z
    .string()
    .trim()
    .min(1, message)
    .max(200, "Option value is too long")
    .refine((v) => allowSet.has(v), { message });
}

export function optionalAllowedString(
  allowed: readonly string[],
  message = "Invalid option selected"
) {
  const allowSet = new Set(allowed);
  return z
    .string()
    .trim()
    .max(200, "Option value is too long")
    .refine((v) => !v || allowSet.has(v), { message })
    .optional();
}

export function safeText(opts: {
  min?: number;
  max: number;
  minMessage?: string;
  maxMessage?: string;
}) {
  let schema = z.string().trim();
  if (opts.min !== undefined) {
    schema = schema.min(opts.min, opts.minMessage);
  }
  schema = schema.max(
    opts.max,
    opts.maxMessage || `Must be ${opts.max} characters or fewer`
  );
  return schema.refine((v) => !hasControlChars(v), {
    message: "Input contains invalid control characters",
  });
}

export function optionalSafeText(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .refine((v) => !hasControlChars(v), {
      message: "Input contains invalid control characters",
    })
    .optional();
}

export function allowedStringArray(
  allowed: readonly string[],
  maxItems: number = allowed.length
) {
  const allowSet = new Set(allowed);
  return z
    .array(
      z
        .string()
        .trim()
        .max(150, "Option value is too long")
        .refine((v) => allowSet.has(v), { message: "Invalid option selected" })
    )
    .max(maxItems, `You may select at most ${maxItems} options`);
}
