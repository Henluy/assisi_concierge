import { NextRequest, NextResponse } from "next/server";
import { logger } from "./logger";

export type ApiHandler = (req: NextRequest, ctx?: unknown) => Promise<Response>;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function withApiHandler(name: string, handler: ApiHandler): ApiHandler {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (error) {
      if (error instanceof ApiError) {
        logger.warn(`api.${name}`, error.message, { status: error.status });
        return NextResponse.json(
          { error: error.message, details: error.details },
          { status: error.status },
        );
      }
      const Sentry = await import("@sentry/nextjs");
      Sentry.captureException(error, { tags: { route: name } });
      logger.error(`api.${name}`, "Unhandled error", { error });
      return NextResponse.json(
        { error: "Internal Server Error" },
        { status: 500 },
      );
    }
  };
}

const RATE_LIMIT_BUCKETS = new Map<string, { count: number; reset: number }>();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const bucket = RATE_LIMIT_BUCKETS.get(key);
  if (!bucket || bucket.reset < now) {
    RATE_LIMIT_BUCKETS.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}
