"use client";

import * as React from "react";
import { Ruler } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CHART_SIZES,
  FIT_GUIDE,
  SIZE_CHART,
  chartSizeFor,
  type ChartUnit,
} from "@/lib/size-chart";
import { cn } from "@/lib/utils";

/** "Size guide" link that opens the garment measurement chart. */
export function SizeGuide({ selected }: { selected?: string }) {
  const [unit, setUnit] = React.useState<ChartUnit>("inches");
  const active = selected ? chartSizeFor(selected) : "";
  const rows: [string, readonly number[]][] = Object.entries(SIZE_CHART[unit]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm font-light underline underline-offset-4 transition-colors hover:text-foreground/70"
        >
          <Ruler className="size-4" strokeWidth={1.5} />
          Size guide
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Garment measurement chart</DialogTitle>
          <DialogDescription>
            Garment measurements. Your size is highlighted when it is on the chart.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2" role="group" aria-label="Units">
          {(["inches", "cm"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={unit === option}
              onClick={() => setUnit(option)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-light transition-colors",
                unit === option ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
              )}
            >
              {option === "inches" ? "Inches" : "Cms"}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[34rem] border-collapse text-center text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th scope="col" className="px-3 py-2.5 text-left font-medium">Size</th>
                {CHART_SIZES.map((size) => (
                  <th
                    key={size}
                    scope="col"
                    className={cn("px-2 py-2.5 font-medium", size === active && "bg-foreground text-background")}
                  >
                    {size}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, values]) => (
                <tr key={label} className="border-b last:border-0">
                  <th scope="row" className="whitespace-nowrap px-3 py-2.5 text-left font-medium">
                    {label}
                  </th>
                  {values.map((value, index) => (
                    <td
                      key={CHART_SIZES[index]}
                      className={cn(
                        "px-2 py-2.5 font-light tabular-nums",
                        CHART_SIZES[index] === active && "bg-muted font-medium",
                      )}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="text-sm font-medium">How to select the perfect size</h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {FIT_GUIDE.map((fit) => (
              <div key={fit.name} className="rounded-xl border p-3">
                <dt className="text-sm font-medium">{fit.name}</dt>
                <dd className="mt-1 text-sm font-light text-foreground/70">{fit.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </DialogContent>
    </Dialog>
  );
}
