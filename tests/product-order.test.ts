import { describe, expect, it } from "vitest";
import { hasRealName, namedFirst } from "@/lib/catalog";

describe("shop order", () => {
  it("treats a bare number or blank as unnamed", () => {
    expect(hasRealName("12")).toBe(false);
    expect(hasRealName(" 7 ")).toBe(false);
    expect(hasRealName("")).toBe(false);
    expect(hasRealName("Black Cutwork Abaya")).toBe(true);
    expect(hasRealName("Piece 12")).toBe(true);
  });

  it("puts named pieces first and keeps each group's order", () => {
    const list = [{ name: "1" }, { name: "Rose Kurta" }, { name: "2" }, { name: "Ivory Set" }, { name: "3" }];
    expect(namedFirst(list).map((p) => p.name)).toEqual(["Rose Kurta", "Ivory Set", "1", "2", "3"]);
  });

  it("does not change the list when nothing is named", () => {
    const list = [{ name: "1" }, { name: "2" }];
    expect(namedFirst(list)).toEqual(list);
  });
});
