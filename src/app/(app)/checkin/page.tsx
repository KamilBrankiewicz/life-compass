import { createClient } from "@/lib/supabase/server";
import type { WeeklyCheckin } from "@/lib/types";
import { CheckinStepper } from "@/components/checkin/checkin-stepper";
import { CheckinHistory } from "@/components/checkin/checkin-history";
import { AlertTriangle } from "lucide-react";

export default async function CheckinPage() {
  const supabase = await createClient();

  const { data: checkins } = await supabase
    .from("weekly_checkins")
    .select("*")
    .order("week_start", { ascending: false })
    .limit(12);

  const allCheckins = (checkins ?? []) as WeeklyCheckin[];

  const lowMoodStreak =
    allCheckins.length >= 2 &&
    (allCheckins[0].mood ?? 5) <= 2 &&
    (allCheckins[1].mood ?? 5) <= 2;

  const lowSleepStreak =
    allCheckins.length >= 2 &&
    (allCheckins[0].sleep_quality ?? 5) <= 2 &&
    (allCheckins[1].sleep_quality ?? 5) <= 2;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Tygodniowy check-in
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Krótka refleksja nad minionymi dniami i plan na nowy tydzień.
        </p>
      </div>

      {(lowMoodStreak || lowSleepStreak) && (
        <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-orange-500">
                {lowMoodStreak && lowSleepStreak
                  ? "Twój nastrój i sen spadły drugi tydzień z rzędu."
                  : lowMoodStreak
                    ? "Twój nastrój spadł drugi tydzień z rzędu."
                    : "Twój sen spadł drugi tydzień z rzędu."}
              </p>
              <p className="text-muted-foreground mt-1">
                Może warto coś odłożyć zamiast dodawać?
              </p>
            </div>
          </div>
        </div>
      )}

      <CheckinStepper lastCheckin={allCheckins.length > 0 ? allCheckins[0] : null} />

      <CheckinHistory checkins={allCheckins} />
    </div>
  );
}
