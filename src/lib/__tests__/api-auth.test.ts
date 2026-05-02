import { isSuperAdmin } from "../api-auth";

describe("isSuperAdmin", () => {
  const ORIGINAL = process.env.SUPER_ADMIN_EMAILS;
  afterAll(() => {
    process.env.SUPER_ADMIN_EMAILS = ORIGINAL;
  });

  it("returns false when no emails are configured", () => {
    process.env.SUPER_ADMIN_EMAILS = "";
    expect(isSuperAdmin("anyone@example.com")).toBe(false);
  });

  it("returns false for null/undefined input", () => {
    process.env.SUPER_ADMIN_EMAILS = "admin@example.com";
    expect(isSuperAdmin(undefined)).toBe(false);
    expect(isSuperAdmin(null)).toBe(false);
  });

  it("matches a configured email exactly", () => {
    process.env.SUPER_ADMIN_EMAILS = "admin@example.com,boss@example.com";
    expect(isSuperAdmin("admin@example.com")).toBe(true);
    expect(isSuperAdmin("boss@example.com")).toBe(true);
    expect(isSuperAdmin("user@example.com")).toBe(false);
  });

  it("handles whitespace in the comma list", () => {
    process.env.SUPER_ADMIN_EMAILS = " admin@example.com , other@example.com ";
    expect(isSuperAdmin("admin@example.com")).toBe(true);
    expect(isSuperAdmin("other@example.com")).toBe(true);
  });
});
