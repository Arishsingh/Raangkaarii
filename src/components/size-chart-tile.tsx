"use client";

import Image from "next/image";
import { Pin } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CHART = "/size-chart.webp";

/**
 * The first card in the shop grid, pinned the way a post is pinned on
 * Instagram. Tapping it opens the full measurement chart.
 */
export function SizeChartTile() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Open the garment measurement chart"
          className="relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card text-left transition-shadow hover:shadow-md"
        >
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background">
            <Pin className="size-3.5" strokeWidth={1.75} />
            Pinned
          </span>
          <span className="relative block aspect-[4/5] shrink-0 bg-white">
            <Image
              src={CHART}
              alt="Garment measurement chart in inches and centimetres, sizes S to 5XL"
              fill
              sizes="(min-width: 1280px) 340px, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 90vw"
              className="object-contain p-1"
              priority
            />
          </span>
          <span className="p-4">
            <span className="block font-serif text-lg">Size chart</span>
            <span className="mt-1 block text-sm font-light text-foreground/60">
              Bust, waist and hip for S to 5XL. Tap to see it full size.
            </span>
          </span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-2 sm:max-w-3xl">
        <DialogTitle className="sr-only">Garment measurement chart</DialogTitle>
        <DialogDescription className="sr-only">
          Garment measurements in inches and centimetres, and how to select the perfect size.
        </DialogDescription>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={CHART}
          alt="Garment measurement chart in inches and centimetres, with a guide to choosing your fit"
          className="h-auto w-full rounded-lg"
        />
      </DialogContent>
    </Dialog>
  );
}
