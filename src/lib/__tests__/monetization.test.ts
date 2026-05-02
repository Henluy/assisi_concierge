import { getMonetizedLink } from "../monetization";

const merchantSingle = jest.fn();

jest.mock("../supabase", () => ({
  createAdminClient: () => ({
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          maybeSingle: () => merchantSingle(),
        }),
      }),
    }),
  }),
}));

describe("getMonetizedLink", () => {
  beforeEach(() => merchantSingle.mockReset());

  it("returns an internal tracking link when the place is a registered merchant", async () => {
    merchantSingle.mockResolvedValueOnce({
      data: { id: "m1", subscription_plan: "sponsored" },
    });

    const out = await getMonetizedLink({
      place_id: "gp1",
      name: "Hotel Sample",
      types: ["lodging"],
    });

    expect(out.is_affiliate).toBe(false);
    expect(out.is_sponsored).toBe(true);
    expect(out.url).toContain("/place/m1");
  });

  it("returns a Booking affiliate link for hotels when BOOKING_AFFILIATE_ID is set", async () => {
    merchantSingle.mockResolvedValueOnce({ data: null });
    process.env.BOOKING_AFFILIATE_ID = "BK_TEST";

    const out = await getMonetizedLink({
      place_id: "gp2",
      name: "Hotel Two",
      types: ["lodging"],
    });

    expect(out.url).toContain("booking.com");
    expect(out.url).toContain("aid=BK_TEST");
    expect(out.is_affiliate).toBe(true);
    delete process.env.BOOKING_AFFILIATE_ID;
  });

  it("falls back to a Google Maps deep link when no affiliate id is configured", async () => {
    merchantSingle.mockResolvedValueOnce({ data: null });
    delete process.env.BOOKING_AFFILIATE_ID;
    delete process.env.VIATOR_AFFILIATE_ID;

    const out = await getMonetizedLink({
      place_id: "gp3",
      name: "Hotel Three",
      types: ["lodging"],
    });

    expect(out.url).toContain("google.com/maps");
    expect(out.is_affiliate).toBe(false);
  });
});
