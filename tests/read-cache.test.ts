import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("read cache after an admin write", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("a refresh that was already running cannot bring back old data", async () => {
    const { readWithFallback, invalidateReads } = await import("@/lib/db");
    let db = "old";
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));

    // Warm the cache.
    expect(await readWithFallback("k", async () => db, "empty", "t")).toBe("old");

    // 31s later a page view returns the stale copy and starts a slow refresh
    // that has already read "old" from the database.
    vi.setSystemTime(Date.now() + 31_000);
    const slow = async () => {
      const seen = db;
      await gate;
      return seen;
    };
    expect(await readWithFallback("k", slow, "empty", "t")).toBe("old");

    // The admin saves while that refresh is still in flight.
    db = "new";
    invalidateReads();
    expect(await readWithFallback("k", async () => db, "empty", "t")).toBe("new");

    // The slow refresh now lands. It must not overwrite the newer answer.
    release();
    await vi.advanceTimersByTimeAsync(10);
    expect(await readWithFallback("k", async () => "should-not-read", "empty", "t")).toBe("new");
  });

  it("serves the new value straight after invalidation", async () => {
    const { readWithFallback, invalidateReads } = await import("@/lib/db");
    let db = "old";
    await readWithFallback("k", async () => db, "empty", "t");
    db = "new";
    invalidateReads();
    expect(await readWithFallback("k", async () => db, "empty", "t")).toBe("new");
  });
});
