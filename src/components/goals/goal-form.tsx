"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { goalSchema, AREA_KEYS } from "@/lib/schemas";
import { AREAS, type AreaKey } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2, Plus } from "lucide-react";

interface GoalFormProps {
  activeCount: number;
  activeCountByArea?: Record<string, number>;
  onCreated?: () => void;
}

export function GoalForm({ activeCount, activeCountByArea = {}, onCreated }: GoalFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [overloadModal, setOverloadModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [title, setTitle] = useState("");
  const [specific, setSpecific] = useState("");
  const [measurable, setMeasurable] = useState("");
  const [achievableNote, setAchievableNote] = useState("");
  const [relevantTo, setRelevantTo] = useState("");
  const [deadline, setDeadline] = useState("");
  const [area, setArea] = useState<string>("career");

  function handleOpen() {
    if (activeCount >= 5) {
      setOverloadModal(true);
    } else {
      setOpen(true);
    }
  }

  function resetForm() {
    setTitle("");
    setSpecific("");
    setMeasurable("");
    setAchievableNote("");
    setRelevantTo("");
    setDeadline("");
    setArea("career");
    setErrors({});
  }

  async function handleSubmit() {
    setErrors({});
    const input = {
      title,
      specific,
      measurable,
      achievable_note: achievableNote || undefined,
      relevant_to: relevantTo || undefined,
      deadline: deadline || undefined,
      area,
    };

    const parsed = goalSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string;
        fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("goals").insert({
      ...parsed.data,
      user_id: user.id,
    });

    setSaving(false);
    if (error) {
      setErrors({ _form: "Nie udało się zapisać. Spróbuj ponownie." });
      return;
    }

    resetForm();
    setOpen(false);
    onCreated?.();
    router.refresh();
  }

  return (
    <>
      <Button onClick={handleOpen}>
        <Plus className="h-4 w-4 mr-2" />
        Nowy cel
      </Button>

      <Dialog open={overloadModal} onOpenChange={setOverloadModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Czy to jest coś, co naprawdę chcesz teraz podjąć?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Masz już {activeCount} aktywnych celów. Dodanie kolejnego może rozproszyć
            Twoje siły. Może warto najpierw coś wstrzymać lub porzucić?
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setOverloadModal(false)}
            >
              Przejrzyj swoje cele
            </Button>
            <Button
              onClick={() => {
                setOverloadModal(false);
                setOpen(true);
              }}
            >
              Dodaj mimo to
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) resetForm();
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nowy cel SMART</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tytuł</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Krótki tytuł celu"
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Obszar życia</Label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {AREA_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {AREAS[key as AreaKey].label}
                  </option>
                ))}
              </select>
              {(activeCountByArea[area] ?? 0) >= 3 && (
                <p className="text-xs text-orange-500">
                  {activeCountByArea[area]} z Twoich celów dotyczy obszaru „{AREAS[area as AreaKey]?.label}".
                  Inne obszary mogą na tym tracić — czy na pewno chcesz tu dodać kolejny?
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>
                Specific — co dokładnie chcesz osiągnąć?
              </Label>
              <Textarea
                value={specific}
                onChange={(e) => setSpecific(e.target.value)}
                rows={2}
              />
              {errors.specific && (
                <p className="text-xs text-destructive">{errors.specific}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>
                Measurable — po czym poznasz, że osiągnąłeś?
              </Label>
              <Textarea
                value={measurable}
                onChange={(e) => setMeasurable(e.target.value)}
                rows={2}
              />
              {errors.measurable && (
                <p className="text-xs text-destructive">{errors.measurable}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>
                Achievable — czy to realne? (opcjonalnie)
              </Label>
              <Textarea
                value={achievableNote}
                onChange={(e) => setAchievableNote(e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>
                Relevant — dlaczego to ważne? (opcjonalnie)
              </Label>
              <Textarea
                value={relevantTo}
                onChange={(e) => setRelevantTo(e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Time-bound — do kiedy?</Label>
              <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            {errors._form && (
              <p className="text-sm text-destructive">{errors._form}</p>
            )}
          </div>
          <DialogFooter>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Zapisz cel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
