import { z } from "zod";

export function wordCount(text: string | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Strictly allows only http:// or https:// URLs with a valid hostname
 * and no embedded credentials (blocks javascript:, data:, file:, etc.).
 */
export function isValidHttpUrl(raw: string): boolean {
  if (!raw || raw.length > 2048) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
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
