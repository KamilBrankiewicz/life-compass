import { createClient } from "@/lib/supabase/server";
import { AREAS, type AreaKey } from "@/lib/constants";
import type { Goal, ActionItem } from "@/lib/types";
import { GoalForm } from "@/components/goals/goal-form";
import { GoalCard } from "@/components/goals/goal-card";
import { GoalsFilter } from "@/components/goals/goals-filter";
import { Target } from "lucide-react";

export default async function GoalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = params.status || "active";

  const supabase = await createClient();

  const goalsQuery = supabase
    .from("goals")
    .select("*")
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    goalsQuery.eq("status", statusFilter);
  }

  const [{ data: goals }, { data: items }, { count: activeCount }, { data: activeGoalsForArea }] =
    await Promise.all([
      goalsQuery,
      supabase
        .from("action_items")
        .select("*")
        .not("goal_id", "is", null)
        .order("created_at", { ascending: true }),
      supabase
        .from("goals")
        .select("*", { count: "exact", head: true })
        .eq("status", "active"),
      supabase
        .from("goals")
        .select("area")
        .eq("status", "active"),
    ]);

  const activeCountByArea: Record<string, number> = {};
  for (const g of activeGoalsForArea ?? []) {
    activeCountByArea[g.area] = (activeCountByArea[g.area] ?? 0) + 1;
  }

  const allGoals = (goals ?? []) as Goal[];
  const allItems = (items ?? []) as ActionItem[];

  const itemsByGoal = new Map<string, ActionItem[]>();
  for (const item of allItems) {
    if (!item.goal_id) continue;
    const list = itemsByGoal.get(item.goal_id) ?? [];
    list.push(item);
    itemsByGoal.set(item.goal_id, list);
  }

  const goalsByArea = new Map<string, Goal[]>();
  for (const goal of allGoals) {
    const list = goalsByArea.get(goal.area) ?? [];
    list.push(goal);
    goalsByArea.set(goal.area, list);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cele</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Twoje cele SMART powiązane z obszarami życia.
          </p>
        </div>
        <GoalForm activeCount={activeCount ?? 0} activeCountByArea={activeCountByArea} />
      </div>

      <GoalsFilter current={statusFilter} />

      {allGoals.length === 0 ? (
        <div className="text-center py-12">
          <Target className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">
            {statusFilter === "active"
              ? "Nie masz jeszcze celów. Zacznij od jednego — jednego wystarczy."
              : "Brak celów w tej kategorii."}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(goalsByArea.entries()).map(([areaKey, areaGoals]) => {
            const area = AREAS[areaKey as AreaKey];
            return (
              <div key={areaKey} className="space-y-3">
                <h2
                  className="text-sm font-semibold flex items-center gap-2"
                  style={{ color: area?.color }}
                >
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: area?.color }}
                  />
                  {area?.label}
                </h2>
                <div className="space-y-3">
                  {areaGoals.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      actionItems={itemsByGoal.get(goal.id) ?? []}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
