/**
 * Shared Sentry scrubber. Used by both the client and server instrumentation
 * hooks. Recursively redacts known PII keys and clamps overlong strings so we
 * never ship secrets, prompt content, or full chat messages to Sentry.
 */

import type { ErrorEvent } from "@sentry/nextjs";

const PII_KEYS = new Set([
  "email",
  "phone",
  "password",
  "authorization",
  "cookie",
  "set-cookie",
  "x-api-key",
  "message",
  "prompt",
  "text",
  "imageurl",
  "tts",
  "content",
]);

const MAX_STRING_LENGTH = 500;
const MAX_DEPTH = 6;

export function scrub(obj: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH || obj == null) return obj;
  if (typeof obj === "string") {
    return obj.length > MAX_STRING_LENGTH
      ? obj.slice(0, MAX_STRING_LENGTH) + "…"
      : obj;
  }
  if (Array.isArray(obj)) return obj.map((v) => scrub(v, depth + 1));
  if (typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      out[k] = PII_KEYS.has(k.toLowerCase())
        ? "[redacted]"
        : scrub(v, depth + 1);
    }
    return out;
  }
  return obj;
}

/**
 * Mutate the dynamic, user-controlled portions of a Sentry event in place.
 * Returns the same reference so it can be plugged in directly as `beforeSend`.
 */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    event.request = scrub(event.request) as ErrorEvent["request"];
  }
  if (event.extra) {
    event.extra = scrub(event.extra) as ErrorEvent["extra"];
  }
  if (event.contexts) {
    event.contexts = scrub(event.contexts) as ErrorEvent["contexts"];
  }
  return event;
}
