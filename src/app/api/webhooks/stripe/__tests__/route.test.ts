/**
 * Stripe webhook contract tests.
 *
 * Covers:
 *   - Missing/invalid signature is rejected (400)
 *   - First valid event is recorded in stripe_events and processed
 *   - Replay of the same event id is detected by the unique-key guard
 *     and short-circuits with { duplicate: true }
 *   - Infra failure on the idempotence insert fails closed (500) so Stripe
 *     retries
 *   - Subscription event activates the merchant
 *   - One-shot booking event creates a referral row
 */
import { NextRequest } from "next/server";

const verifyMock = jest.fn();
jest.mock("@/lib/stripe", () => ({
  verifyWebhookSignature: (
    payload: Buffer | string,
    signature: string,
    secret: string,
  ) => verifyMock(payload, signature, secret),
}));

const merchantUpdateMock = jest.fn();
const referralInsertMock = jest.fn();
const eventInsertMock = jest.fn();

jest.mock("@/lib/supabase", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === "stripe_events") {
        return {
          insert: (row: { event_id: string; event_type: string }) =>
            eventInsertMock(row),
        };
      }
      if (table === "merchants") {
        return {
          update: (patch: Record<string, unknown>) => ({
            eq: (col: string, val: string) =>
              merchantUpdateMock(patch, col, val),
          }),
        };
      }
      if (table === "referrals") {
        return {
          insert: (row: Record<string, unknown>) => referralInsertMock(row),
        };
      }
      return {};
    },
  }),
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  },
}));

import { POST } from "../route";

function buildRequest(body: string, signature?: string): NextRequest {
  const headers = new Headers();
  if (signature) headers.set("stripe-signature", signature);
  return new NextRequest("https://example.com/api/webhooks/stripe", {
    method: "POST",
    headers,
    body,
  });
}

const ORIGINAL_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

describe("/api/webhooks/stripe POST", () => {
  beforeEach(() => {
    verifyMock.mockReset();
    merchantUpdateMock.mockReset().mockResolvedValue({ error: null });
    referralInsertMock.mockReset().mockResolvedValue({ error: null });
    eventInsertMock.mockReset().mockResolvedValue({ error: null });
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  });
  afterAll(() => {
    process.env.STRIPE_WEBHOOK_SECRET = ORIGINAL_SECRET;
  });

  it("returns 400 when the stripe-signature header is missing", async () => {
    const res = await POST(buildRequest("{}"));
    expect(res.status).toBe(400);
    expect(verifyMock).not.toHaveBeenCalled();
    expect(eventInsertMock).not.toHaveBeenCalled();
  });

  it("returns 400 when the webhook secret is not configured", async () => {
    delete process.env.STRIPE_WEBHOOK_SECRET;
    const res = await POST(buildRequest("{}", "sig_x"));
    expect(res.status).toBe(400);
  });

  it("returns 400 when the signature cannot be verified", async () => {
    verifyMock.mockReturnValueOnce(null);
    const res = await POST(buildRequest("{}", "sig_invalid"));
    expect(res.status).toBe(400);
  });

  it("processes a merchant_subscription event and marks the merchant sponsored", async () => {
    verifyMock.mockReturnValueOnce({
      id: "evt_sub_1",
      type: "checkout.session.completed",
      data: {
        object: {
          metadata: {
            type: "merchant_subscription",
            merchantId: "merchant-42",
          },
        },
      },
    });

    const res = await POST(buildRequest("{}", "sig_ok"));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ received: true });
    expect(eventInsertMock).toHaveBeenCalledWith({
      event_id: "evt_sub_1",
      event_type: "checkout.session.completed",
    });
    expect(merchantUpdateMock).toHaveBeenCalledWith(
      { subscription_plan: "sponsored" },
      "id",
      "merchant-42",
    );
    expect(referralInsertMock).not.toHaveBeenCalled();
  });

  it("processes a one-shot booking event and creates a referral", async () => {
    verifyMock.mockReturnValueOnce({
      id: "evt_book_1",
      type: "checkout.session.completed",
      data: {
        object: {
          amount_total: 4500,
          customer_email: "tourist@example.com",
          metadata: {
            merchantId: "merchant-7",
            experienceId: "exp-truffle",
          },
        },
      },
    });

    const res = await POST(buildRequest("{}", "sig_ok"));

    expect(res.status).toBe(200);
    expect(referralInsertMock).toHaveBeenCalledWith({
      merchant_id: "merchant-7",
      user_id: "tourist@example.com",
      amount: 45,
      status: "paid",
    });
    expect(merchantUpdateMock).not.toHaveBeenCalled();
  });

  it("treats a replayed event as a duplicate and short-circuits", async () => {
    verifyMock.mockReturnValueOnce({
      id: "evt_replay",
      type: "checkout.session.completed",
      data: { object: { metadata: {} } },
    });
    // Simulate the unique-violation a replay triggers in stripe_events.
    eventInsertMock.mockResolvedValueOnce({
      error: { code: "23505", message: "duplicate key" },
    });

    const res = await POST(buildRequest("{}", "sig_ok"));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ received: true, duplicate: true });
    expect(merchantUpdateMock).not.toHaveBeenCalled();
    expect(referralInsertMock).not.toHaveBeenCalled();
  });

  it("fails closed (500) on idempotence-store infra errors so Stripe retries", async () => {
    verifyMock.mockReturnValueOnce({
      id: "evt_infra",
      type: "checkout.session.completed",
      data: { object: { metadata: {} } },
    });
    eventInsertMock.mockResolvedValueOnce({
      error: { code: "08006", message: "connection lost" },
    });

    const res = await POST(buildRequest("{}", "sig_ok"));

    expect(res.status).toBe(500);
    expect(merchantUpdateMock).not.toHaveBeenCalled();
    expect(referralInsertMock).not.toHaveBeenCalled();
  });

  it("returns 500 if the merchant subscription update fails", async () => {
    verifyMock.mockReturnValueOnce({
      id: "evt_sub_err",
      type: "checkout.session.completed",
      data: {
        object: {
          metadata: {
            type: "merchant_subscription",
            merchantId: "merchant-x",
          },
        },
      },
    });
    merchantUpdateMock.mockResolvedValueOnce({
      error: { message: "update failed" },
    });

    const res = await POST(buildRequest("{}", "sig_ok"));
    expect(res.status).toBe(500);
  });

  it("ignores irrelevant event types but still records them for idempotence", async () => {
    verifyMock.mockReturnValueOnce({
      id: "evt_ignored",
      type: "invoice.paid",
      data: { object: {} },
    });

    const res = await POST(buildRequest("{}", "sig_ok"));
    expect(res.status).toBe(200);
    expect(eventInsertMock).toHaveBeenCalledWith({
      event_id: "evt_ignored",
      event_type: "invoice.paid",
    });
    expect(merchantUpdateMock).not.toHaveBeenCalled();
    expect(referralInsertMock).not.toHaveBeenCalled();
  });
});
