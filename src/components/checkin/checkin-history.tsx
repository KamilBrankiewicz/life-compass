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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeeklyCheckin } from "@/lib/types";

interface CheckinHistoryProps {
  checkins: WeeklyCheckin[];
}

const SLIDER_LABELS_5 = ["Fatalnie", "Słabo", "Średnio", "Dobrze", "Świetnie"];

export function CheckinHistory({ checkins }: CheckinHistoryProps) {
  if (checkins.length === 0) return null;

  const sorted = [...checkins].sort(
    (a, b) => new Date(a.week_start).getTime() - new Date(b.week_start).getTime()
  );

  const chartData = sorted.map((c) => ({
    week: c.week_start,
    Nastrój: c.mood,
    Sen: c.sleep_quality,
  }));

  const phoneData = sorted
    .filter((c) => c.phone_hours_estimate !== null)
    .map((c) => ({
      week: c.week_start,
      "Telefon (h/dzień)": c.phone_hours_estimate,
    }));

  return (
    <div className="space-y-6">
      {sorted.length >= 2 && (
        <>
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Trendy: nastrój i sen</h2>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="week"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                />
                <YAxis
                  domain={[1, 5]}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Nastrój"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="Sen"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {phoneData.length >= 2 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Telefon w czasie</h2>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={phoneData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="week"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  />
                  <YAxis
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Telefon (h/dzień)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Historia check-inów</h2>
        <div className="space-y-3">
          {checkins.map((c) => (
            <Card key={c.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Tydzień od {c.week_start}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  {c.mood && (
                    <div>
                      <span className="text-muted-foreground">Nastrój: </span>
                      {SLIDER_LABELS_5[c.mood - 1]}
                    </div>
                  )}
                  {c.sleep_quality && (
                    <div>
                      <span className="text-muted-foreground">Sen: </span>
                      {SLIDER_LABELS_5[c.sleep_quality - 1]}
                    </div>
                  )}
                  {c.rest_quality && (
                    <div>
                      <span className="text-muted-foreground">Odpoczynek: </span>
                      {SLIDER_LABELS_5[c.rest_quality - 1]}
                    </div>
                  )}
                  {c.relationship_time && (
                    <div>
                      <span className="text-muted-foreground">Bliscy: </span>
                      {SLIDER_LABELS_5[c.relationship_time - 1]}
                    </div>
                  )}
                  {c.phone_hours_estimate !== null && (
                    <div>
                      <span className="text-muted-foreground">Telefon: </span>
                      ~{c.phone_hours_estimate}h/dzień
                    </div>
                  )}
                </div>
                {c.wins && (
                  <p>
                    <span className="text-muted-foreground">Sukcesy: </span>
                    {c.wins}
                  </p>
                )}
                {c.stuck && (
                  <p>
                    <span className="text-muted-foreground">Blokady: </span>
                    {c.stuck}
                  </p>
                )}
                {c.next_steps && c.next_steps.length > 0 && (
                  <div>
                    <span className="text-muted-foreground">Plany: </span>
                    {c.next_steps.join(", ")}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
