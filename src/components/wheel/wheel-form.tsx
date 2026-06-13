"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { wheelEntrySchema, AREA_KEYS } from "@/lib/schemas";
import { AREAS, type AreaKey } from "@/lib/constants";
import type { WheelEntry } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { WheelRadarChart } from "./radar-chart";
import { Loader2, Save } from "lucide-react";

interface WheelFormProps {
  lastEntry: WheelEntry | null;
}

export function WheelForm({ lastEntry }: WheelFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultValues: Record<string, number> = {};
  for (const key of AREA_KEYS) {
    defaultValues[key] = lastEntry
      ? (lastEntry[key as keyof WheelEntry] as number)
      : 5;
  }

  const [values, setValues] = useState<Record<string, number>>(defaultValues);
  const [note, setNote] = useState("");

  function updateValue(key: string, val: number) {
    setValues((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSubmit() {
    setError(null);
    const input = { ...values, note: note || undefined };
    const parsed = wheelEntrySchema.safeParse(input);
    if (!parsed.success) {
      setError("Sprawdź, czy wszystkie wartości są między 1 a 10.");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Nie jesteś zalogowany.");
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("wheel_of_life_entries")
      .insert({ ...parsed.data, user_id: user.id });

    setSaving(false);
    if (insertError) {
      setError("Nie udało się zapisać. Spróbuj ponownie.");
      return;
    }

    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardContent className="p-4 space-y-5">
          {AREA_KEYS.map((key) => {
            const area = AREAS[key as AreaKey];
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: area.color }}
                    />
                    {area.label}
                  </Label>
                  <span className="text-sm font-mono font-medium tabular-nums w-6 text-right">
                    {values[key]}
                  </span>
                </div>
                <Slider
                  min={1}
                  max={10}
                  step={1}
                  value={[values[key]]}
                  onValueChange={(val) => updateValue(key, Array.isArray(val) ? val[0] : val)}
                />
              </div>
            );
          })}

          <div className="space-y-2 pt-2">
            <Label className="text-sm">Notatka (opcjonalnie)</Label>
            <Textarea
              placeholder="Co wpłynęło na te oceny?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button onClick={handleSubmit} disabled={saving} className="w-full">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Zapisz ocenę
          </Button>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center">
        <WheelRadarChart values={values} />
      </div>
    </div>
  );
}
