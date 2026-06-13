"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AREAS, type AreaKey } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowRight, ArrowLeft, Save } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  active: "Aktywny",
  done: "Zakończony",
  abandoned: "Porzucony",
  paused: "Wstrzymany",
};

const STEPS = [
  { title: "Przegląd celów z tego kwartału", field: "goals" },
  { title: "Co chcesz zachować?", field: "keep" },
  { title: "Co chcesz odpuścić?", field: "drop" },
  { title: "Co chcesz dodać?", field: "add" },
  { title: "Podsumowanie", field: "notes" },
];

interface QuarterlyStepperProps {
  recentGoals: { title: string; status: string; area: string; status_note: string | null }[];
}

export function QuarterlyStepper({ recentGoals }: QuarterlyStepperProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [goalsReview, setGoalsReview] = useState("");
  const [whatKeep, setWhatKeep] = useState("");
  const [whatDrop, setWhatDrop] = useState("");
  const [whatAdd, setWhatAdd] = useState("");
  const [notes, setNotes] = useState("");

  function getCurrentQuarter() {
    const now = new Date();
    const q = Math.ceil((now.getMonth() + 1) / 3);
    return `Q${q} ${now.getFullYear()}`;
  }

  async function handleSubmit() {
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    await supabase.from("quarterly_reviews").insert({
      user_id: user.id,
      period: getCurrentQuarter(),
      goals_review: goalsReview.trim() || null,
      what_keep: whatKeep.trim() || null,
      what_drop: whatDrop.trim() || null,
      what_add: whatAdd.trim() || null,
      notes: notes.trim() || null,
    });

    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  if (saved) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-4">
          <p className="text-lg font-medium">Refleksja kwartalna zapisana</p>
          <p className="text-sm text-muted-foreground">
            Wróć za 3 miesiące, żeby zobaczyć, co się zmieniło.
          </p>
          <Button variant="outline" onClick={() => router.push("/")}>
            Wróć do pulpitu
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center gap-2 mb-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        <p className="text-lg font-medium">{STEPS[step].title}</p>

        {step === 0 && (
          <div className="space-y-4">
            {recentGoals.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Twoje cele z ostatniego czasu:</p>
                <div className="space-y-1">
                  {recentGoals.map((g, i) => {
                    const area = AREAS[g.area as AreaKey];
                    return (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: area?.color, color: area?.color }}
                        >
                          {area?.label}
                        </Badge>
                        <span className={g.status === "done" ? "line-through text-muted-foreground" : ""}>
                          {g.title}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({STATUS_LABELS[g.status] ?? g.status})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <Textarea
              value={goalsReview}
              onChange={(e) => setGoalsReview(e.target.value)}
              placeholder="Który cel dał Ci najwięcej? Co Cię zaskoczyło?"
              rows={4}
            />
          </div>
        )}

        {step === 1 && (
          <Textarea
            value={whatKeep}
            onChange={(e) => setWhatKeep(e.target.value)}
            placeholder="Co działało dobrze i chcesz kontynuować?"
            rows={4}
            autoFocus
          />
        )}

        {step === 2 && (
          <Textarea
            value={whatDrop}
            onChange={(e) => setWhatDrop(e.target.value)}
            placeholder="Co Cię obciąża i warto odpuścić?"
            rows={4}
            autoFocus
          />
        )}

        {step === 3 && (
          <Textarea
            value={whatAdd}
            onChange={(e) => setWhatAdd(e.target.value)}
            placeholder="Co nowego chcesz wprowadzić w najbliższym kwartale?"
            rows={4}
            autoFocus
          />
        )}

        {step === 4 && (
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Wolna notatka — cokolwiek chcesz zapamiętać"
            rows={4}
            autoFocus
          />
        )}

        <div className="flex justify-between pt-2">
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Wstecz
          </Button>

          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep(step + 1)}>
              Dalej
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Zapisz refleksję
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
