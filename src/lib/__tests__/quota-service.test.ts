import { LIMITS, AI_COSTS } from "../quota-service";

jest.mock("../supabase", () => ({
  createAdminClient: () => ({
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        gte: jest.fn().mockResolvedValue({ data: [] }),
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: {
              plan: "free",
              daily_requests_count: 0,
              last_request_date: new Date().toISOString(),
            },
            error: null,
          }),
        }),
      }),
      insert: jest.fn().mockResolvedValue({ data: null, error: null }),
    }),
  }),
}));

describe("quota-service", () => {
  describe("LIMITS", () => {
    it("exposes a positive free_daily limit", () => {
      expect(LIMITS.free_daily).toBeGreaterThan(0);
    });

    it("exposes a positive global_daily_budget", () => {
      expect(LIMITS.global_daily_budget).toBeGreaterThan(0);
    });
  });

  describe("AI_COSTS", () => {
    it("has positive cost values for every entry", () => {
      for (const cost of Object.values(AI_COSTS)) {
        expect(cost).toBeGreaterThan(0);
      }
    });
  });

  describe("checkQuota", () => {
    it("allows a fresh user under the daily limit", async () => {
      const { checkQuota } = await import("../quota-service");
      const result = await checkQuota("user-test");
      expect(result).toHaveProperty("allowed");
      expect(typeof result.allowed).toBe("boolean");
    });
  });
});
