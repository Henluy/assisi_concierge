import * as Sentry from "@sentry/nextjs";
import { scrubEvent } from "@/lib/sentry-scrubber";

const isProd = process.env.NODE_ENV === "production";
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: isProd ? 0.1 : 1.0,
    debug: false,
    replaysOnErrorSampleRate: isProd ? 0.5 : 1.0,
    replaysSessionSampleRate: isProd ? 0.05 : 0.1,
    sendDefaultPii: false,
    beforeSend: (event) => scrubEvent(event),
  });
}

// Required to capture client-side router transition errors (Next.js 15+).
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
