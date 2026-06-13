import { createClient } from "@/lib/supabase/server";
import type { QuarterlyReview } from "@/lib/types";
import { QuarterlyStepper } from "@/components/quarterly/quarterly-stepper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function QuarterlyPage() {
  const supabase = await createClient();

  const { data: reviews } = await supabase
    .from("quarterly_reviews")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(8);

  const { data: recentGoals } = await supabase
    .from("goals")
    .select("title, status, area, status_note")
    .order("created_at", { ascending: false })
    .limit(20);

  const { data: recentWheels } = await supabase
    .from("wheel_of_life_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(3);

  const allReviews = (reviews ?? []) as QuarterlyReview[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Refleksja kwartalna
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Co 3 miesiące warto spojrzeć na całość z dystansu.
        </p>
      </div>

      <QuarterlyStepper
        recentGoals={(recentGoals ?? []) as { title: string; status: string; area: string; status_note: string | null }[]}
      />

      {allReviews.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Historia refleksji</h2>
          {allReviews.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  {r.period} — {new Date(r.created_at).toLocaleDateString("pl-PL")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {r.what_keep && (
                  <p><span className="text-muted-foreground">Zachować: </span>{r.what_keep}</p>
                )}
                {r.what_drop && (
                  <p><span className="text-muted-foreground">Odpuścić: </span>{r.what_drop}</p>
                )}
                {r.what_add && (
                  <p><span className="text-muted-foreground">Dodać: </span>{r.what_add}</p>
                )}
                {r.notes && (
                  <p><span className="text-muted-foreground">Notatki: </span>{r.notes}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
