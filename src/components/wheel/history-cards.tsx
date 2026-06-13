"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";
import type { WheelEntry } from "@/lib/types";

interface HistoryCardsProps {
  entries: WheelEntry[];
}

export function HistoryCards({ entries }: HistoryCardsProps) {
  if (entries.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Historia</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {entries.map((entry) => {
          const date = new Date(entry.created_at);
          const formatted = date.toLocaleDateString("pl-PL", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
          const avg =
            AREA_KEYS.reduce(
              (sum, k) => sum + (entry[k as keyof WheelEntry] as number),
              0
            ) / AREA_KEYS.length;

          return (
            <Card key={entry.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {formatted}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  {AREA_KEYS.map((key) => {
                    const area = AREAS[key as AreaKey];
                    const val = entry[key as keyof WheelEntry] as number;
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="flex items-center gap-1.5">
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: area.color }}
                          />
                          <span className="text-muted-foreground truncate">
                            {area.label}
                          </span>
                        </span>
                        <span className="font-mono tabular-nums">{val}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="text-xs text-muted-foreground pt-1 border-t">
                  Średnia: {avg.toFixed(1)}
                </div>
                {entry.note && (
                  <p className="text-xs text-muted-foreground italic">
                    {entry.note}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
