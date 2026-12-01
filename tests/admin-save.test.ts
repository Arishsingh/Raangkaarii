import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

// Admin gate and Next's cache hooks are the only things faked; the database,
// the store and the read cache are the real code.
vi.mock("@/lib/admin", () => ({
  assertAdmin: vi.fn(async () => ({ id: "admin", email: "admin@example.com" })),
  getAdminUser: vi.fn(async () => ({ id: "admin" })),
  isAdmin: vi.fn(async () => true),
}));
const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn() }));

const ID = "test-admin-save-fixture";

beforeAll(() => {
  if (!process.env.DATABASE_URL) {
    const env = readFileSync(".env.local", "utf8");
    process.env.DATABASE_URL = env.match(/^DATABASE_URL="?([^"\n]+)"?$/m)?.[1];
  }
});

describe("admin quick edit persists", () => {
  beforeEach(async () => {
    const { upsertAdminProduct } = await import("@/lib/catalog-store");
    await upsertAdminProduct({
      id: ID, name: "Fixture", blurb: "", price: 1000, compareAt: null,
      image: "/x.webp", video: "", images: ["/x.webp"], videos: [], alt: "Fixture",
      category: "", collections: [], fabric: "Cotton", colour: "Ivory",
      occasion: "Everyday", style: "Separates", print: "Plain", sizes: ["M"],
      badges: [], rating: 4.6, inStock: true,
    });
  });
  afterAll(async () => {
    const { deleteAdminProduct } = await import("@/lib/catalog-store");
    await deleteAdminProduct(ID);
  });

  it("saves name, price and sizes and shows them on the next read", async () => {
    const { quickEditProduct } = await import("@/app/admin/actions");
    const { listAdminProducts, getAdminProduct } = await import("@/lib/catalog-store");
    await listAdminProducts(); // warm the read cache, as a page view would
    const result = await quickEditProduct({
      id: ID, name: "Renamed", price: 2500, compareAt: null, blurb: "b",
      sizes: ["L", "XL"], inStock: true,
    });
    expect(result.ok).toBe(true);
    const row = await getAdminProduct(ID);
    expect(row?.name).toBe("Renamed");
    expect(row?.price).toBe(2500);
    const listed = (await listAdminProducts()).find((p) => p.id === ID);
    expect(listed?.name).toBe("Renamed");
    expect(listed?.price).toBe(2500);
    expect(listed?.sizes).toEqual(["L", "XL"]);
  });
});

function form(fields: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    for (const entry of Array.isArray(value) ? value : [value]) data.append(key, entry);
  }
  return data;
}
const base = {
  name: "Renamed", price: "3200", blurb: "", images: "/x.webp", sizes: ["M", "L"],
};

describe("admin full form (saveProduct)", () => {
  const FORM_ID = "test-admin-form-fixture";
  beforeEach(async () => {
    const { upsertAdminProduct } = await import("@/lib/catalog-store");
    await upsertAdminProduct({
      id: FORM_ID, name: "1", blurb: "", price: 0, compareAt: null,
      image: "/x.webp", video: "", images: ["/x.webp"], videos: [], alt: "p",
      category: "", collections: [], fabric: "Cotton", colour: "Ivory",
      occasion: "Everyday", style: "Separates", print: "Plain", sizes: ["M"],
      badges: [], rating: 4.6, inStock: true,
    });
  });
  afterAll(async () => {
    const { deleteAdminProduct } = await import("@/lib/catalog-store");
    await deleteAdminProduct(FORM_ID);
    await deleteAdminProduct("test-brand-new-piece");
  });

  it("saves edits to an imported piece that has no category yet", async () => {
    const { saveProduct } = await import("@/app/admin/actions");
    const { getAdminProduct } = await import("@/lib/catalog-store");
    const result = await saveProduct({ ok: false, message: "" }, form({ ...base, editingId: FORM_ID }));
    expect(result).toMatchObject({ ok: true });
    const row = await getAdminProduct(FORM_ID);
    expect(row).toMatchObject({ name: "Renamed", price: 3200, sizes: ["M", "L"] });
  });

  it("still asks a brand-new piece for a category or heading", async () => {
    const { saveProduct } = await import("@/app/admin/actions");
    const result = await saveProduct({ ok: false, message: "" }, form({ ...base, name: "Brand new piece" }));
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/category or a heading/);
  });

  it("rejects a zero price and a was-price below the price", async () => {
    const { saveProduct } = await import("@/app/admin/actions");
    const zero = await saveProduct({ ok: false, message: "" }, form({ ...base, editingId: FORM_ID, price: "0" }));
    expect(zero.ok).toBe(false);
    const bad = await saveProduct({ ok: false, message: "" }, form({ ...base, editingId: FORM_ID, compareAt: "3000" }));
    expect(bad.ok).toBe(false);
    expect(bad.message).toMatch(/was-price/);
  });

  it("keeps the photos when a piece is saved", async () => {
    const { saveProduct } = await import("@/app/admin/actions");
    const { getAdminProduct } = await import("@/lib/catalog-store");
    await saveProduct({ ok: false, message: "" }, form({ ...base, editingId: FORM_ID, images: ["/a.webp", "/b.webp"] }));
    expect((await getAdminProduct(FORM_ID))?.images).toEqual(["/a.webp", "/b.webp"]);
  });

  it("refuses a save when the caller is not an admin", async () => {
    const admin = await import("@/lib/admin");
    vi.mocked(admin.getAdminUser).mockResolvedValueOnce(null as never);
    const { saveProduct } = await import("@/app/admin/actions");
    const { getAdminProduct } = await import("@/lib/catalog-store");
    const result = await saveProduct({ ok: false, message: "" }, form({ ...base, editingId: FORM_ID, name: "Hacked" }));
    expect(result).toMatchObject({ ok: false, message: "Not authorised." });
    expect((await getAdminProduct(FORM_ID))?.name).toBe("1");
  });
});
