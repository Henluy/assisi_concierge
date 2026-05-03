import * as Sentry from "@sentry/nextjs";
import { scrubEvent } from "@/lib/sentry-scrubber";

const isProd = process.env.NODE_ENV === "production";
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;

export function register() {
  if (!dsn) return;

  if (process.env.NEXT_RUNTIME === "nodejs") {
    Sentry.init({
      dsn,
      tracesSampleRate: isProd ? 0.1 : 1.0,
      debug: false,
      sendDefaultPii: false,
      beforeSend: (event) => scrubEvent(event),
    });
  } else if (process.env.NEXT_RUNTIME === "edge") {
    Sentry.init({
      dsn,
      tracesSampleRate: isProd ? 0.1 : 1.0,
      debug: false,
      sendDefaultPii: false,
    });
  }
}

// Forward route-handler errors to Sentry (Next.js 15+).
export const onRequestError = Sentry.captureRequestError;
