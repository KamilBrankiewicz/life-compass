import { createClient } from "@/lib/supabase/server";
import type { AvoidedItem } from "@/lib/types";
import { AvoidedList } from "@/components/avoided/avoided-list";

export default async function AvoidedPage() {
  const supabase = await createClient();

  const [{ data: active }, { data: resolved }] = await Promise.all([
    supabase
      .from("avoided_items")
      .select("*")
      .is("resolved_at", null)
      .order("last_surfaced_at", { ascending: true }),
    supabase
      .from("avoided_items")
      .select("*")
      .not("resolved_at", "is", null)
      .order("resolved_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <AvoidedList
      activeItems={(active ?? []) as AvoidedItem[]}
      resolvedItems={(resolved ?? []) as AvoidedItem[]}
    />
  );
}
