"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowRight, ArrowLeft, Save } from "lucide-react";

const HUMAN_NEEDS = [
  "Bezpieczeństwo",
  "Autonomia",
  "Uznanie",
  "Rozwój",
  "Przynależność",
  "Wpływ",
  "Odpoczynek",
  "Sens",
  "Bliskość",
  "Sprawiedliwość",
  "Wolność wyboru",
  "Spokój",
];

const STEPS = [
  { title: "Co chcę zrobić / mieć / zmienić?", field: "initial" },
  { title: "Dlaczego to jest dla mnie ważne?", field: "why" },
  { title: "Jak inaczej mógłbym to osiągnąć?", field: "alternatives" },
];

export function NeedsForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [initialSolution, setInitialSolution] = useState("");
  const [whyImportant, setWhyImportant] = useState("");
  const [discoveredNeed, setDiscoveredNeed] = useState("");
  const [alternatives, setAlternatives] = useState("");
  const [area, setArea] = useState("");

  async function handleSubmit() {
    if (!initialSolution.trim()) return;
    setSaving(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    await supabase.from("needs_discoveries").insert({
      user_id: user.id,
      initial_solution: initialSolution.trim(),
      why_important: whyImportant.trim() || null,
      discovered_need: discoveredNeed.trim() || null,
      alternatives: alternatives.trim() || null,
      area: area || null,
    });

    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  if (saved) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-4">
          <p className="text-lg font-medium">Refleksja zapisana</p>
          <p className="text-sm text-muted-foreground">
            Wracaj do swoich odkrytych potrzeb — wzorce się powtarzają.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSaved(false);
              setStep(0);
              setInitialSolution("");
              setWhyImportant("");
              setDiscoveredNeed("");
              setAlternatives("");
              setArea("");
            }}
          >
            Nowa refleksja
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
          <Textarea
            value={initialSolution}
            onChange={(e) => setInitialSolution(e.target.value)}
            placeholder="np. Chcę zmienić pracę / Chcę kupić nowy samochód / Chcę mieć więcej czasu"
            rows={4}
            autoFocus
          />
        )}

        {step === 1 && (
          <div className="space-y-4">
            <Textarea
              value={whyImportant}
              onChange={(e) => setWhyImportant(e.target.value)}
              placeholder="Czego mi brakuje w obecnej sytuacji? Jaką potrzebę to zaspokoi?"
              rows={4}
              autoFocus
            />
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                Może chodzi o jedną z tych potrzeb?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HUMAN_NEEDS.map((need) => (
                  <button
                    key={need}
                    type="button"
                    onClick={() => setDiscoveredNeed(need)}
                    className={`px-2.5 py-1 rounded-full text-xs transition-colors ${
                      discoveredNeed === need
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {need}
                  </button>
                ))}
              </div>
              <Textarea
                value={discoveredNeed}
                onChange={(e) => setDiscoveredNeed(e.target.value)}
                placeholder="Odkryta potrzeba (lub wybierz powyżej)"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Obszar życia (opcjonalnie)</Label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">— wybierz —</option>
                {AREA_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {AREAS[key as AreaKey].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <Textarea
            value={alternatives}
            onChange={(e) => setAlternatives(e.target.value)}
            placeholder="Jakie inne sposoby mogłyby zaspokoić tę potrzebę?"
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
            <Button onClick={handleSubmit} disabled={saving || !initialSolution.trim()}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Zapisz
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
