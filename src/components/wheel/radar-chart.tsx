"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";

interface WheelRadarChartProps {
  values: Record<string, number>;
  compact?: boolean;
}

export function WheelRadarChart({ values, compact }: WheelRadarChartProps) {
  const data = AREA_KEYS.map((key) => ({
    area: AREAS[key as AreaKey].label,
    value: values[key] ?? 5,
    fullMark: 10,
  }));

  return (
    <ResponsiveContainer width="100%" height={compact ? 200 : 320}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius={compact ? 70 : 120}>
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis
          dataKey="area"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: compact ? 10 : 12 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 10]}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
          tickCount={6}
        />
        <Radar
          name="Ocena"
          dataKey="value"
          stroke="hsl(var(--primary))"
          fill="hsl(var(--primary))"
          fillOpacity={0.2}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
