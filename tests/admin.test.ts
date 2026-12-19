import { beforeEach, describe, expect, it, vi } from "vitest";

const authMock = vi.fn();
vi.mock("@/auth", () => ({ auth: authMock }));
const verifiedMock = vi.fn();
vi.mock("@/lib/users-store", () => ({ emailIsVerified: verifiedMock }));

describe("admin access", () => {
  beforeEach(() => {
    vi.resetModules();
    authMock.mockReset();
    delete process.env.ADMIN_EMAILS;
    delete process.env.ADMIN_EMAIL;
  });

  it("recognises an admin address regardless of case", async () => {
    const { emailIsAdmin } = await import("@/lib/admin");
    expect(emailIsAdmin("arishsingh9469@gmail.com")).toBe(true);
    expect(emailIsAdmin("ArishSingh9469@Gmail.com")).toBe(true);
  });

  it("refuses everyone else, and missing addresses", async () => {
    const { emailIsAdmin } = await import("@/lib/admin");
    expect(emailIsAdmin("customer@gmail.com")).toBe(false);
    expect(emailIsAdmin("")).toBe(false);
    expect(emailIsAdmin(null)).toBe(false);
    expect(emailIsAdmin(undefined)).toBe(false);
  });

  it("does not match a lookalike address", async () => {
    const { emailIsAdmin } = await import("@/lib/admin");
    expect(emailIsAdmin("arishsingh9469@gmail.com.evil.example")).toBe(false);
    expect(emailIsAdmin(" arishsingh9469@gmail.com")).toBe(false);
  });

  it("uses ADMIN_EMAILS instead of the built-in list when it is set", async () => {
    process.env.ADMIN_EMAILS = "owner@rangkaarii.in, Second@Rangkaarii.in";
    const { emailIsAdmin } = await import("@/lib/admin");
    expect(emailIsAdmin("owner@rangkaarii.in")).toBe(true);
    expect(emailIsAdmin("second@rangkaarii.in")).toBe(true);
    expect(emailIsAdmin("arishsingh9469@gmail.com")).toBe(false);
  });

  it("getAdminUser returns null when signed out or not an admin", async () => {
    const { getAdminUser } = await import("@/lib/admin");
    authMock.mockResolvedValueOnce(null);
    expect(await getAdminUser()).toBeNull();
    authMock.mockResolvedValueOnce({ user: { email: "customer@gmail.com" } });
    expect(await getAdminUser()).toBeNull();
  });

  it("getAdminUser returns the admin's session user", async () => {
    const { getAdminUser } = await import("@/lib/admin");
    const user = { id: "u1", email: "arishsingh9469@gmail.com" };
    verifiedMock.mockResolvedValueOnce(true);
    authMock.mockResolvedValueOnce({ user });
    expect(await getAdminUser()).toEqual(user);
  });

  it("getAdminUser refuses an admin address that was never verified", async () => {
    const { getAdminUser } = await import("@/lib/admin");
    verifiedMock.mockResolvedValueOnce(false);
    authMock.mockResolvedValueOnce({ user: { id: "u1", email: "arishsingh9469@gmail.com" } });
    expect(await getAdminUser()).toBeNull();
  });

  describe("when the accounts database is flaky", () => {
    const user = { id: "u1", email: "arishsingh9469@gmail.com" };

    beforeEach(() => {
      verifiedMock.mockReset();
      vi.spyOn(console, "error").mockImplementation(() => {});
    });

    it("retries once, so a single dropped lookup does not remove admin", async () => {
      const { getAdminUser } = await import("@/lib/admin");
      verifiedMock.mockRejectedValueOnce(new Error("connection reset")).mockResolvedValueOnce(true);
      authMock.mockResolvedValueOnce({ user });
      expect(await getAdminUser()).toEqual(user);
      expect(verifiedMock).toHaveBeenCalledTimes(2);
    });

    it("still refuses when the lookup keeps failing", async () => {
      const { getAdminUser } = await import("@/lib/admin");
      verifiedMock.mockRejectedValue(new Error("bad auth"));
      authMock.mockResolvedValueOnce({ user });
      expect(await getAdminUser()).toBeNull();
    });

    it("remembers a proven address, so an outage a minute later keeps admin on", async () => {
      const { getAdminUser } = await import("@/lib/admin");
      verifiedMock.mockResolvedValueOnce(true);
      authMock.mockResolvedValue({ user });
      expect(await getAdminUser()).toEqual(user);
      verifiedMock.mockRejectedValue(new Error("down"));
      expect(await getAdminUser()).toEqual(user);
    });

    it("never lets the cache admit someone who is not on the admin list", async () => {
      const { getAdminUser } = await import("@/lib/admin");
      verifiedMock.mockResolvedValue(true);
      authMock.mockResolvedValue({ user: { id: "u2", email: "customer@gmail.com" } });
      expect(await getAdminUser()).toBeNull();
    });

    it("does not remember an address that was found unverified", async () => {
      const { getAdminUser } = await import("@/lib/admin");
      authMock.mockResolvedValue({ user });
      verifiedMock.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
      expect(await getAdminUser()).toBeNull();
      expect(await getAdminUser()).toEqual(user);
    });
  });
});
