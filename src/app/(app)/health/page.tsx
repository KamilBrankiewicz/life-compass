import { createClient } from "@/lib/supabase/server";
import type { HealthReminder } from "@/lib/types";
import { HealthList } from "@/components/health/health-list";

export default async function HealthPage() {
  const supabase = await createClient();

  const [{ data: upcoming }, { data: done }] = await Promise.all([
    supabase
      .from("health_reminders")
      .select("*")
      .is("done_at", null)
      .order("due_date", { ascending: true }),
    supabase
      .from("health_reminders")
      .select("*")
      .not("done_at", "is", null)
      .order("done_at", { ascending: false })
      .limit(10),
  ]);

  return (
    <HealthList
      upcoming={(upcoming ?? []) as HealthReminder[]}
      completed={(done ?? []) as HealthReminder[]}
    />
  );
}
