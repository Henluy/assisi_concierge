/**
 * Cloudflare Turnstile server-side verification.
 *
 * Site keys (public, embedded in the client):
 *   - production:           process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
 *   - dev fallback:         "1x00000000000000000000AA" (always passes)
 *   - dev "always blocks":  "2x00000000000000000000AB"
 *
 * Secrets (server-only):
 *   - production:           process.env.TURNSTILE_SECRET
 *   - dev fallback:         "1x0000000000000000000000000000000AA" (always passes)
 *
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

import { logger } from "./logger";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const DEV_TEST_SECRET = "1x0000000000000000000000000000000AA";

export const TURNSTILE_DEV_SITE_KEY = "1x00000000000000000000AA";

export function getTurnstileSiteKey(): string {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || TURNSTILE_DEV_SITE_KEY;
}

interface VerifyResponse {
  success: boolean;
  "error-codes"?: string[];
  challenge_ts?: string;
  hostname?: string;
  action?: string;
  cdata?: string;
}

export interface TurnstileResult {
  ok: boolean;
  /** Cloudflare error codes (e.g. ["timeout-or-duplicate"]). */
  errors?: string[];
}

/**
 * Verify a Turnstile token against Cloudflare's siteverify endpoint.
 * Fail-closed: returns `{ ok: false }` on network errors.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  remoteIp?: string,
): Promise<TurnstileResult> {
  if (!token) return { ok: false, errors: ["missing-token"] };

  const secret = process.env.TURNSTILE_SECRET || DEV_TEST_SECRET;

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      // 5s ceiling — we don't want the registration endpoint hanging.
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) {
      logger.warn("turnstile", "siteverify HTTP failure", {
        status: res.status,
      });
      return { ok: false, errors: [`http-${res.status}`] };
    }
    const data = (await res.json()) as VerifyResponse;
    if (!data.success) {
      logger.info("turnstile", "token rejected", {
        errors: data["error-codes"],
      });
      return { ok: false, errors: data["error-codes"] };
    }
    return { ok: true };
  } catch (error) {
    logger.error("turnstile", "verification request failed", {
      error: (error as Error).message,
    });
    return { ok: false, errors: ["network-error"] };
  }
}
