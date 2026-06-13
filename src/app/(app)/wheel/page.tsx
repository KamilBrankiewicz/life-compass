import { createClient } from "@/lib/supabase/server";
import type { WheelEntry } from "@/lib/types";
import { WheelForm } from "@/components/wheel/wheel-form";
import { TrendChart } from "@/components/wheel/trend-chart";
import { EatingDetection } from "@/components/wheel/eating-detection";
import { HistoryCards } from "@/components/wheel/history-cards";

export default async function WheelPage() {
  const supabase = await createClient();

  const { data: entries } = await supabase
    .from("wheel_of_life_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(12);

  const allEntries = (entries ?? []) as WheelEntry[];
  const lastEntry = allEntries.length > 0 ? allEntries[0] : null;
  const historyEntries = allEntries.slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Koło Życia</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Oceń swoje 8 obszarów życia w skali 1–10.
        </p>
      </div>

      <WheelForm lastEntry={lastEntry} />

      <EatingDetection entries={allEntries} />

      {allEntries.length >= 2 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Trendy</h2>
          <TrendChart entries={allEntries} />
        </div>
      )}

      <HistoryCards entries={historyEntries} />
    </div>
  );
}
