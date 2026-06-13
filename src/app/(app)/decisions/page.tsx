import { createClient } from "@/lib/supabase/server";
import type { Decision } from "@/lib/types";
import { DecisionCard } from "@/components/decisions/decision-card";
import { DecisionForm } from "@/components/decisions/decision-form";
import { Scale } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function DecisionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const statusFilter = params.status || "open";

  const supabase = await createClient();

  const query = supabase
    .from("decisions")
    .select("*")
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    query.eq("status", statusFilter);
  }

  const { data: decisions } = await query;
  const allDecisions = (decisions ?? []) as Decision[];

  const FILTERS = [
    { value: "open", label: "Otwarte" },
    { value: "decided", label: "Podjęte" },
    { value: "deferred", label: "Odroczone" },
    { value: "all", label: "Wszystkie" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Decyzje</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Strukturyzuj ważne wybory zamiast wahać się tygodniami.
          </p>
        </div>
        <DecisionForm />
      </div>

      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={`/decisions?status=${filter.value}`}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
              statusFilter === filter.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent"
            )}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {allDecisions.length === 0 ? (
        <div className="text-center py-12">
          <Scale className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">
            {statusFilter === "open"
              ? "Brak otwartych decyzji. To dobrze — lub może coś odkładasz?"
              : "Brak decyzji w tej kategorii."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {allDecisions.map((decision) => (
            <DecisionCard key={decision.id} decision={decision} />
          ))}
        </div>
      )}
    </div>
  );
}
