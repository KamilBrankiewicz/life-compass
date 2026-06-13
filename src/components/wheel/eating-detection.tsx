"use client";

import { AlertTriangle } from "lucide-react";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";
import type { WheelEntry } from "@/lib/types";

interface EatingDetectionProps {
  entries: WheelEntry[];
}

interface EatingPair {
  rising: AreaKey;
  falling: AreaKey;
  riseDelta: number;
  fallDelta: number;
}

export function EatingDetection({ entries }: EatingDetectionProps) {
  if (entries.length < 2) return null;

  const sorted = [...entries].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const current = sorted[0];
  const previous = sorted[1];

  const pairs: EatingPair[] = [];

  for (const rising of AREA_KEYS) {
    const riseDelta =
      (current[rising as keyof WheelEntry] as number) -
      (previous[rising as keyof WheelEntry] as number);
    if (riseDelta < 2) continue;

    for (const falling of AREA_KEYS) {
      if (falling === rising) continue;
      const fallDelta =
        (current[falling as keyof WheelEntry] as number) -
        (previous[falling as keyof WheelEntry] as number);
      if (fallDelta > -2) continue;

      pairs.push({
        rising: rising as AreaKey,
        falling: falling as AreaKey,
        riseDelta,
        fallDelta,
      });
    }
  }

  if (pairs.length === 0) return null;

  return (
    <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-4 space-y-2">
      <div className="flex items-center gap-2 text-orange-500 font-medium text-sm">
        <AlertTriangle className="h-4 w-4" />
        Uwaga — możliwe zjadanie obszarów
      </div>
      {pairs.map((pair, i) => (
        <p key={i} className="text-sm text-muted-foreground">
          <strong style={{ color: AREAS[pair.rising].color }}>
            {AREAS[pair.rising].label}
          </strong>{" "}
          rośnie (+{pair.riseDelta}), ale{" "}
          <strong style={{ color: AREAS[pair.falling].color }}>
            {AREAS[pair.falling].label}
          </strong>{" "}
          spada ({pair.fallDelta}) — warto sprawdzić, czy jedno nie dzieje się
          kosztem drugiego.
        </p>
      ))}
    </div>
  );
}
