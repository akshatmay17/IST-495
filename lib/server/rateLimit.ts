import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

/**
 * Sliding-window rate limiting.
 *
 * With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set (free at
 * upstash.com, or via Vercel's Upstash integration), limits are shared
 * across every server instance and survive restarts. Without them we fall
 * back to an in-memory counter, which is fine for local development but
 * resets on restart and is per-instance on serverless hosts.
 */

type Rule = { limit: number; windowSec: number };

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN })
    : null;

const limiters = new Map<string, Ratelimit>();
const memory = new Map<string, { count: number; resetAt: number }>();

export const rateLimitBackend = redis ? "upstash" : "memory";

export async function rateLimit(bucket: string, id: string, rule: Rule): Promise<{ ok: boolean; retryAfter: number }> {
  if (redis) {
    const name = `${bucket}:${rule.limit}:${rule.windowSec}`;
    let limiter = limiters.get(name);
    if (!limiter) {
      limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(rule.limit, `${rule.windowSec} s`), prefix: `wisecard:${bucket}` });
      limiters.set(name, limiter);
    }
    const r = await limiter.limit(id);
    return { ok: r.success, retryAfter: Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
  }

  const key = `${bucket}:${id}`;
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now > entry.resetAt) {
    memory.set(key, { count: 1, resetAt: now + rule.windowSec * 1000 });
    if (memory.size > 10_000) {
      for (const [k, v] of Array.from(memory.entries())) if (now > v.resetAt) memory.delete(k);
    }
    return { ok: true, retryAfter: 0 };
  }
  if (entry.count >= rule.limit) return { ok: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  entry.count++;
  return { ok: true, retryAfter: 0 };
}

export function tooManyRequests(retryAfter: number, message = "Too many requests. Please wait a moment and try again.") {
  return NextResponse.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfter) } });
}

/** Best-effort client IP (Vercel and most proxies set x-forwarded-for). */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

/** Test helper: clear the in-memory counters. */
export function _resetMemoryRateLimits() {
  memory.clear();
}
