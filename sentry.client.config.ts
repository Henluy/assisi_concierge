import * as Sentry from "@sentry/nextjs";

const isProd = process.env.NODE_ENV === "production";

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
  "imageUrl",
]);

function scrub(obj: unknown, depth = 0): unknown {
  if (depth > 6 || obj == null) return obj;
  if (typeof obj === "string")
    return obj.length > 500 ? obj.slice(0, 500) + "…" : obj;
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

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: isProd ? 0.1 : 1.0,
  debug: false,
  replaysOnErrorSampleRate: isProd ? 0.5 : 1.0,
  replaysSessionSampleRate: isProd ? 0.05 : 0.1,
  sendDefaultPii: false,
  beforeSend(event) {
    if (event.request)
      event.request = scrub(event.request) as typeof event.request;
    if (event.extra) event.extra = scrub(event.extra) as typeof event.extra;
    if (event.contexts)
      event.contexts = scrub(event.contexts) as typeof event.contexts;
    return event;
  },
});
