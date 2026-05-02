import { rateLimit, ApiError, withApiHandler } from "../api-handler";
import { NextRequest } from "next/server";

describe("rateLimit", () => {
  it("allows up to N requests in the window", () => {
    const key = `t1-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      expect(rateLimit(key, 3, 1000)).toBe(true);
    }
    expect(rateLimit(key, 3, 1000)).toBe(false);
  });

  it("resets after the window expires", async () => {
    const key = `t2-${Date.now()}`;
    expect(rateLimit(key, 1, 50)).toBe(true);
    expect(rateLimit(key, 1, 50)).toBe(false);
    await new Promise((r) => setTimeout(r, 80));
    expect(rateLimit(key, 1, 50)).toBe(true);
  });
});

describe("withApiHandler", () => {
  it("returns 500 with generic message on unexpected error", async () => {
    const handler = withApiHandler("test", async () => {
      throw new Error("boom");
    });
    const res = await handler(new NextRequest("http://localhost/test"));
    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json.error).toBe("Internal Server Error");
  });

  it("forwards ApiError status and message", async () => {
    const handler = withApiHandler("test", async () => {
      throw new ApiError(403, "Forbidden");
    });
    const res = await handler(new NextRequest("http://localhost/test"));
    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe("Forbidden");
  });
});
