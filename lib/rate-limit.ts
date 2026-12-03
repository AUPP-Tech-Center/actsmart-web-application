interface RateLimitRecord {
  count: number;
  resetTime: number;
}

interface CloudflareRateLimiterBinding {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
}

const MAX_MAP_ENTRIES = 2000;
const ipMap = new Map<string, RateLimitRecord>();

function checkInMemoryRateLimit(
  ip: string,
  maxRequests: number,
  windowMs: number
): { success: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const record = ipMap.get(ip);

  if (ipMap.size >= MAX_MAP_ENTRIES) {
    for (const [key, val] of ipMap.entries()) {
      if (val.resetTime <= now) {
        ipMap.delete(key);
      }
    }
    // Evict lowest-count entry (tie-break earliest resetTime) so actively throttled IPs are not evicted early
    while (ipMap.size >= MAX_MAP_ENTRIES) {
      let victimKey: string | undefined;
      let victimRecord: RateLimitRecord | undefined;
      for (const [key, val] of ipMap.entries()) {
        if (
          !victimRecord ||
          val.count < victimRecord.count ||
          (val.count === victimRecord.count && val.resetTime < victimRecord.resetTime)
        ) {
          victimKey = key;
          victimRecord = val;
        }
      }
      if (victimKey === undefined) break;
      ipMap.delete(victimKey);
    }
  }

  if (!record || record.resetTime <= now) {
    const newRecord: RateLimitRecord = {
      count: 1,
      resetTime: now + windowMs,
    };
    ipMap.set(ip, newRecord);
    return {
      success: true,
      remaining: Math.max(0, maxRequests - 1),
      resetTime: newRecord.resetTime,
    };
  }

  if (record.count >= maxRequests) {
    return { success: false, remaining: 0, resetTime: record.resetTime };
  }

  record.count += 1;
  return {
    success: true,
    remaining: Math.max(0, maxRequests - record.count),
    resetTime: record.resetTime,
  };
}

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

async function tryCloudflareRateLimit(key: string): Promise<boolean | null> {
  try {
    // Only invoke inside an active Cloudflare Workers runtime (or initOpenNextCloudflareForDev),
    // avoiding spawning Wrangler's getPlatformProxy/miniflare during plain Node.js execution.
    const cfCtx = (globalThis as Record<symbol, { env?: Record<string, unknown> } | undefined>)[
      CLOUDFLARE_CONTEXT_SYMBOL
    ];
    const limiter = cfCtx?.env?.SUBMIT_RATE_LIMITER as CloudflareRateLimiterBinding | undefined;
    if (limiter && typeof limiter.limit === "function") {
      const outcome = await limiter.limit({ key });
      return Boolean(outcome?.success);
    }
  } catch {
    console.warn("Cloudflare rate limiter binding error; falling back to in-memory limiter.");
  }
  return null;
}

/**
 * Edge-aware rate limiter:
 * - On Cloudflare Workers: uses the native `SUBMIT_RATE_LIMITER` binding (`wrangler.jsonc`),
 *   available on the Workers Free plan across isolates in the edge PoP.
 * - In local Node development: falls back to a bounded in-memory sliding window map.
 */
export async function checkRateLimit(
  ip: string,
  maxRequests: number = 10,
  windowMs: number = 60 * 1000
): Promise<{ success: boolean; remaining: number; resetTime: number }> {
  const normalizedKey = (ip || "unknown").slice(0, 128);
  const cfResult = await tryCloudflareRateLimit(normalizedKey);
  if (cfResult !== null) {
    return {
      success: cfResult,
      remaining: cfResult ? 1 : 0,
      resetTime: Date.now() + windowMs,
    };
  }

  return checkInMemoryRateLimit(normalizedKey, maxRequests, windowMs);
}
