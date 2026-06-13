"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import type { WeeklyCheckin } from "@/lib/types";
import { Loader2, ArrowRight, ArrowLeft, Plus, X, Save } from "lucide-react";

const SLIDER_LABELS_5 = ["Fatalnie", "Słabo", "Średnio", "Dobrze", "Świetnie"];

const STEPS = [
  { title: "Co się wydarzyło w tym tygodniu?", field: "what_happened" },
  { title: "Co poszło dobrze?", field: "wins" },
  { title: "Gdzie utknąłeś?", field: "stuck" },
  { title: "Jak Ci się żyło?", field: "sliders" },
  { title: "Telefon", field: "phone" },
  { title: "Kroki na nadchodzący tydzień", field: "next_steps" },
];

interface CheckinStepperProps {
  lastCheckin?: WeeklyCheckin | null;
}

export function CheckinStepper({ lastCheckin }: CheckinStepperProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [whatHappened, setWhatHappened] = useState("");
  const [wins, setWins] = useState("");
  const [stuck, setStuck] = useState("");
  const [growWins, setGrowWins] = useState("");
  const [growStuck, setGrowStuck] = useState("");
  const [growWinsOpen, setGrowWinsOpen] = useState(false);
  const [growStuckOpen, setGrowStuckOpen] = useState(false);
  const [sleepQuality, setSleepQuality] = useState(3);
  const [restQuality, setRestQuality] = useState(3);
  const [relationshipTime, setRelationshipTime] = useState(3);
  const [mood, setMood] = useState(3);
  const [phoneHours, setPhoneHours] = useState("");
  const [nextSteps, setNextSteps] = useState<string[]>([""]);

  function addStep() {
    if (nextSteps.length < 3) {
      setNextSteps([...nextSteps, ""]);
    }
  }

  function removeStep(index: number) {
    if (nextSteps.length > 1) {
      setNextSteps(nextSteps.filter((_, i) => i !== index));
    }
  }

  function updateStep(index: number, value: string) {
    const updated = [...nextSteps];
    updated[index] = value;
    setNextSteps(updated);
  }

  function getWeekStart() {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? 6 : day - 1;
    const monday = new Date(now);
    monday.setDate(monday.getDate() - diff);
    return monday.toISOString().split("T")[0];
  }

  function getWeekEnd() {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? 0 : 7 - day;
    const sunday = new Date(now);
    sunday.setDate(sunday.getDate() + diff);
    return sunday.toISOString().split("T")[0];
  }

  async function handleSubmit() {
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Nie jesteś zalogowany.");
      setSaving(false);
      return;
    }

    const filteredSteps = nextSteps.filter((s) => s.trim());
    const weekStart = getWeekStart();
    const weekEnd = getWeekEnd();

    const finalWins = [wins, growWins].filter(Boolean).join("\n\n---\nGROW: ") || null;
    const finalStuck = [stuck, growStuck].filter(Boolean).join("\n\n---\nGROW: ") || null;

    const { error: insertError } = await supabase
      .from("weekly_checkins")
      .insert({
        user_id: user.id,
        week_start: weekStart,
        what_happened: whatHappened || null,
        wins: finalWins,
        stuck: finalStuck,
        sleep_quality: sleepQuality,
        rest_quality: restQuality,
        relationship_time: relationshipTime,
        mood,
        phone_hours_estimate: phoneHours ? parseFloat(phoneHours) : null,
        next_steps: filteredSteps.length > 0 ? filteredSteps : null,
      });

    if (insertError) {
      setError("Nie udało się zapisać. Spróbuj ponownie.");
      setSaving(false);
      return;
    }

    if (filteredSteps.length > 0) {
      const actionItems = filteredSteps.map((text) => ({
        user_id: user.id,
        text,
        due_date: weekEnd,
      }));
      await supabase.from("action_items").insert(actionItems);
    }

    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  if (saved) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-4">
          <p className="text-lg font-medium">Check-in zapisany</p>
          <div className="grid grid-cols-2 gap-4 text-sm text-left max-w-sm mx-auto">
            <div>
              <span className="text-muted-foreground">Sen:</span>{" "}
              {SLIDER_LABELS_5[sleepQuality - 1]}
            </div>
            <div>
              <span className="text-muted-foreground">Odpoczynek:</span>{" "}
              {SLIDER_LABELS_5[restQuality - 1]}
            </div>
            <div>
              <span className="text-muted-foreground">Czas z bliskimi:</span>{" "}
              {SLIDER_LABELS_5[relationshipTime - 1]}
            </div>
            <div>
              <span className="text-muted-foreground">Nastrój:</span>{" "}
              {SLIDER_LABELS_5[mood - 1]}
            </div>
            {phoneHours && (
              <div className="col-span-2">
                <span className="text-muted-foreground">Telefon:</span>{" "}
                ~{phoneHours}h/dzień
              </div>
            )}
          </div>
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
          <Textarea
            value={whatHappened}
            onChange={(e) => setWhatHappened(e.target.value)}
            placeholder="Co ważnego się wydarzyło?"
            rows={4}
            autoFocus
          />
        )}

        {step === 1 && (
          <div className="space-y-3">
            <Textarea
              value={wins}
              onChange={(e) => setWins(e.target.value)}
              placeholder="Z czego jesteś zadowolony?"
              rows={4}
              autoFocus
            />
            <div>
              <button
                type="button"
                onClick={() => setGrowWinsOpen(!growWinsOpen)}
                className="text-xs text-primary hover:underline"
              >
                {growWinsOpen ? "Ukryj" : "Chcesz pogłębić refleksję?"}
              </button>
              {growWinsOpen && (
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-muted-foreground italic">
                    Co w tym tygodniu zrobiłeś, mimo że było trudne?
                  </p>
                  <Textarea
                    value={growWins}
                    onChange={(e) => setGrowWins(e.target.value)}
                    placeholder="Twoja odpowiedź..."
                    rows={3}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <Textarea
              value={stuck}
              onChange={(e) => setStuck(e.target.value)}
              placeholder="Co Cię blokowało lub frustrowało?"
              rows={4}
              autoFocus
            />
            <div>
              <button
                type="button"
                onClick={() => setGrowStuckOpen(!growStuckOpen)}
                className="text-xs text-primary hover:underline"
              >
                {growStuckOpen ? "Ukryj" : "Chcesz pogłębić refleksję?"}
              </button>
              {growStuckOpen && (
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-muted-foreground italic">
                    Co byś zrobił, gdyby nie było żadnych ograniczeń?
                  </p>
                  <Textarea
                    value={growStuck}
                    onChange={(e) => setGrowStuck(e.target.value)}
                    placeholder="Twoja odpowiedź..."
                    rows={3}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <SliderField
              label="Jak Ci się spało?"
              value={sleepQuality}
              onChange={setSleepQuality}
              previousValue={lastCheckin?.sleep_quality}
            />
            <SliderField
              label="Jak odpoczywałeś?"
              value={restQuality}
              onChange={setRestQuality}
              previousValue={lastCheckin?.rest_quality}
            />
            <SliderField
              label="Ile czasu z bliskimi?"
              value={relationshipTime}
              onChange={setRelationshipTime}
              previousValue={lastCheckin?.relationship_time}
            />
            <SliderField
              label="Jaki był Twój nastrój?"
              value={mood}
              onChange={setMood}
              previousValue={lastCheckin?.mood}
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-2">
            <Label>Ile godzin dziennie na telefonie? (estymata)</Label>
            <Input
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={phoneHours}
              onChange={(e) => setPhoneHours(e.target.value)}
              placeholder="np. 3.5"
              autoFocus
            />
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            {nextSteps.map((s, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  value={s}
                  onChange={(e) => updateStep(i, e.target.value)}
                  placeholder={`Krok ${i + 1}`}
                  autoFocus={i === 0}
                />
                {nextSteps.length > 1 && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => removeStep(i)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {nextSteps.length < 3 && (
              <Button size="sm" variant="outline" onClick={addStep}>
                <Plus className="h-4 w-4 mr-1" />
                Dodaj krok
              </Button>
            )}
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}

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
              Zapisz check-in
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SliderField({
  label,
  value,
  onChange,
  previousValue,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  previousValue?: number | null;
}) {
  const delta = previousValue != null ? value - previousValue : null;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        <span className="text-xs text-muted-foreground flex items-center gap-2">
          {SLIDER_LABELS_5[value - 1]}
          {delta !== null && (
            <span className={`font-mono ${delta > 0 ? "text-green-500" : delta < 0 ? "text-red-500" : "text-muted-foreground"}`}>
              {delta > 0 ? `↑${delta}` : delta < 0 ? `↓${Math.abs(delta)}` : "="}
            </span>
          )}
        </span>
      </div>
      <Slider
        min={1}
        max={5}
        step={1}
        value={[value]}
        onValueChange={(val) => onChange(Array.isArray(val) ? val[0] : val)}
      />
    </div>
  );
}
