import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Target,
  CircleDot,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Scale,
  History,
} from "lucide-react";
import Link from "next/link";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";
import type { WheelEntry } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];

  const threeDaysLater = new Date(now);
  threeDaysLater.setDate(threeDaysLater.getDate() + 3);
  const threeDaysStr = threeDaysLater.toISOString().split("T")[0];

  const monday = new Date(now);
  const day = monday.getDay();
  const diff = day === 0 ? 6 : day - 1;
  monday.setDate(monday.getDate() - diff);
  const weekStartStr = monday.toISOString().split("T")[0];

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthStartStr = monthStart.toISOString();

  const threeMonthsAgo = new Date(now);
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  const twelveMonthsAgo = new Date(now);
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const [actionItems, checkinThisWeek, wheelThisMonth, avoidedItems, overdueDecisions, latestWheel, wheel3m, wheel12m] =
    await Promise.all([
      supabase
        .from("action_items")
        .select("*")
        .is("done_at", null)
        .lte("due_date", threeDaysStr)
        .order("due_date", { ascending: true })
        .limit(10),
      supabase
        .from("weekly_checkins")
        .select("id")
        .eq("week_start", weekStartStr)
        .limit(1),
      supabase
        .from("wheel_of_life_entries")
        .select("id")
        .gte("created_at", monthStartStr)
        .limit(1),
      supabase
        .from("avoided_items")
        .select("*")
        .is("resolved_at", null)
        .order("last_surfaced_at", { ascending: true })
        .limit(10),
      supabase
        .from("decisions")
        .select("id, title, deadline")
        .eq("status", "open")
        .lt("deadline", todayStr)
        .limit(5),
      supabase
        .from("wheel_of_life_entries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1),
      supabase
        .from("wheel_of_life_entries")
        .select("*")
        .lte("created_at", threeMonthsAgo.toISOString())
        .order("created_at", { ascending: false })
        .limit(1),
      supabase
        .from("wheel_of_life_entries")
        .select("*")
        .lte("created_at", twelveMonthsAgo.toISOString())
        .order("created_at", { ascending: false })
        .limit(1),
    ]);

  const hasCheckin = (checkinThisWeek.data?.length ?? 0) > 0;
  const hasWheel = (wheelThisMonth.data?.length ?? 0) > 0;

  const surfacedAvoided = (avoidedItems.data ?? []).filter((item) => {
    const lastSurfaced = new Date(item.last_surfaced_at);
    const daysSince =
      (now.getTime() - lastSurfaced.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince >= item.resurface_interval_days;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cześć</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Twoje centrum dowodzenia na dziś.
        </p>
      </div>

      <div className="grid gap-3 grid-cols-2">
        <RitualLamp
          label="Check-in"
          done={hasCheckin}
          href="/checkin"
          icon={<ClipboardCheck className="h-4 w-4" />}
          doneText="Zrobiony w tym tygodniu"
          todoText="Jeszcze nie w tym tygodniu"
        />
        <RitualLamp
          label="Koło Życia"
          done={hasWheel}
          href="/wheel"
          icon={<CircleDot className="h-4 w-4" />}
          doneText="Wypełnione w tym miesiącu"
          todoText="Jeszcze nie w tym miesiącu"
        />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4" />
            Zadania na najbliższe dni
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(actionItems.data?.length ?? 0) === 0 ? (
            <p className="text-sm text-muted-foreground">
              Brak zadań na najbliższe 3 dni. Spokojnie.
            </p>
          ) : (
            <ul className="space-y-2">
              {actionItems.data!.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <span>{item.text}</span>
                    {item.due_date && (
                      <span className="text-xs text-muted-foreground ml-2">
                        {item.due_date}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {(overdueDecisions.data?.length ?? 0) > 0 && (
        <Card className="border-red-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-red-500">
              <Scale className="h-4 w-4" />
              Decyzje po terminie
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {overdueDecisions.data!.map((d: { id: string; title: string; deadline: string }) => (
                <li key={d.id} className="text-sm">
                  <Link href="/decisions" className="hover:underline">
                    {d.title}
                  </Link>
                  <span className="text-xs text-muted-foreground ml-2">
                    termin: {d.deadline}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {surfacedAvoided.length > 0 && (
        <Card className="border-orange-500/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-orange-500">
              <AlertTriangle className="h-4 w-4" />
              Sprawy do podjęcia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {surfacedAvoided.map((item) => (
                <li key={item.id} className="text-sm">
                  <Link
                    href="/avoided"
                    className="hover:underline"
                  >
                    {item.title}
                  </Link>
                  {item.description && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <WheelComparison
        current={latestWheel.data?.[0] as WheelEntry | undefined}
        threeMonths={wheel3m.data?.[0] as WheelEntry | undefined}
        twelveMonths={wheel12m.data?.[0] as WheelEntry | undefined}
      />
    </div>
  );
}

function WheelComparison({
  current,
  threeMonths,
  twelveMonths,
}: {
  current?: WheelEntry;
  threeMonths?: WheelEntry;
  twelveMonths?: WheelEntry;
}) {
  if (!current || (!threeMonths && !twelveMonths)) return null;

  function renderComparison(label: string, past: WheelEntry) {
    return (
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {AREA_KEYS.map((key) => {
            const now = current![key as keyof WheelEntry] as number;
            const then = past[key as keyof WheelEntry] as number;
            const delta = now - then;
            const area = AREAS[key as AreaKey];
            return (
              <div key={key} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: area.color }}
                  />
                  <span className="text-muted-foreground text-xs truncate">
                    {area.label}
                  </span>
                </span>
                <span className={`text-xs font-mono ${delta > 0 ? "text-green-500" : delta < 0 ? "text-red-500" : "text-muted-foreground"}`}>
                  {delta > 0 ? `+${delta}` : delta === 0 ? "=" : delta}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="h-4 w-4" />
          Porównanie z przeszłością
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {threeMonths && renderComparison("3 miesiące temu", threeMonths)}
        {twelveMonths && renderComparison("Rok temu", twelveMonths)}
      </CardContent>
    </Card>
  );
}

function RitualLamp({
  label,
  done,
  href,
  icon,
  doneText,
  todoText,
}: {
  label: string;
  done: boolean;
  href: string;
  icon: React.ReactNode;
  doneText: string;
  todoText: string;
}) {
  return (
    <Link href={href}>
      <Card
        className={
          done
            ? "border-green-500/30 bg-green-500/5"
            : "border-yellow-500/30 bg-yellow-500/5"
        }
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <div
              className={`h-2 w-2 rounded-full ${
                done ? "bg-green-500" : "bg-yellow-500"
              }`}
            />
            <span className="text-sm font-medium flex items-center gap-1.5">
              {icon}
              {label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {done ? doneText : todoText}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
