import { describe, expect, it } from "vitest";
import { CHART_SIZES, SIZE_CHART, chartSizeFor } from "@/lib/size-chart";

describe("size chart", () => {
  it("has a value for every size in every row, in both units", () => {
    for (const unit of Object.values(SIZE_CHART)) {
      for (const values of Object.values(unit)) expect(values).toHaveLength(CHART_SIZES.length);
    }
  });

  it("grows with the size", () => {
    for (const unit of Object.values(SIZE_CHART)) {
      for (const values of Object.values(unit)) {
        expect([...values]).toEqual([...values].sort((a, b) => a - b));
      }
    }
  });

  it("matches the printed chart", () => {
    expect(SIZE_CHART.inches.Bust[0]).toBe(36);
    expect(SIZE_CHART.inches["Hip Round"][7]).toBe(54);
    expect(SIZE_CHART.cm["Low Waist"][4]).toBe(102);
  });

  it("maps the shop's XXL to the chart's 2XL", () => {
    expect(chartSizeFor("XXL")).toBe("2XL");
    expect(chartSizeFor("m")).toBe("M");
    expect(chartSizeFor("3XL")).toBe("3XL");
  });
});
