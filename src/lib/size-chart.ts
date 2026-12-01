/** Garment measurements, as printed on the Rangkaarii size chart. */
export const CHART_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"] as const;

export const SIZE_CHART = {
  inches: {
    Bust: [36, 38, 40, 42, 44, 46, 48, 50],
    "Low Waist": [32, 34, 36, 38, 40, 42, 44, 46],
    "Hip Round": [40, 42, 44, 46, 48, 50, 52, 54],
  },
  cm: {
    Bust: [91, 97, 102, 107, 112, 117, 122, 127],
    "Low Waist": [81, 86, 91, 97, 102, 107, 112, 117],
    "Hip Round": [102, 107, 112, 117, 122, 127, 132, 137],
  },
} as const;

export type ChartUnit = keyof typeof SIZE_CHART;

export const FIT_GUIDE = [
  { name: "Regular fit", text: "Choose a garment with 2 inches of ease compared to your body measurements." },
  { name: "Flare fit", text: "Choose the garment as per your bust and waist measurements." },
  { name: "Kaftan fit", text: "A loose fit, so refer to our standard size chart to ensure the best fit." },
  { name: "Indo-western fit", text: "Choose your size as per your bust, waist and hip measurements." },
] as const;

/** The shop lists double-extra-large as "XXL"; the printed chart says "2XL". */
export function chartSizeFor(size: string) {
  const upper = size.trim().toUpperCase();
  return upper === "XXL" ? "2XL" : upper;
}
