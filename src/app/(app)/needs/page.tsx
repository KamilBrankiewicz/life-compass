import { createClient } from "@/lib/supabase/server";
import type { NeedDiscovery } from "@/lib/types";
import { NeedsForm } from "@/components/needs/needs-form";
import { NeedsHistory } from "@/components/needs/needs-history";

export default async function NeedsPage() {
  const supabase = await createClient();

  const { data: discoveries } = await supabase
    .from("needs_discoveries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Co tak naprawdę potrzebuję?
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Za każdym „chcę X" kryje się głębsza potrzeba. Odkryj ją.
        </p>
      </div>

      <NeedsForm />

      <NeedsHistory discoveries={(discoveries ?? []) as NeedDiscovery[]} />
    </div>
  );
}
