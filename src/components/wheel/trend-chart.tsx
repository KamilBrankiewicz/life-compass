"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";
import type { WheelEntry } from "@/lib/types";

interface TrendChartProps {
  entries: WheelEntry[];
}

export function TrendChart({ entries }: TrendChartProps) {
  const sorted = [...entries].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  const data = sorted.map((entry) => {
    const date = new Date(entry.created_at);
    const row: Record<string, string | number> = {
      date: `${date.getMonth() + 1}/${date.getFullYear().toString().slice(2)}`,
    };
    for (const key of AREA_KEYS) {
      row[key] = entry[key as keyof WheelEntry] as number;
    }
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="date"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
        />
        <YAxis
          domain={[1, 10]}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          labelStyle={{ color: "hsl(var(--foreground))" }}
        />
        <Legend />
        {AREA_KEYS.map((key) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            name={AREAS[key as AreaKey].label}
            stroke={AREAS[key as AreaKey].color}
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
