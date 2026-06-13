"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AREAS, type AreaKey } from "@/lib/constants";
import { AREA_KEYS } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2, Plus, X } from "lucide-react";

export function DecisionForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [area, setArea] = useState("");
  const [costOfWaiting, setCostOfWaiting] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [criteria, setCriteria] = useState([{ name: "", weight: 3 }]);

  function resetForm() {
    setTitle("");
    setDeadline("");
    setArea("");
    setCostOfWaiting("");
    setOptions(["", ""]);
    setCriteria([{ name: "", weight: 3 }]);
  }

  function addOption() {
    if (options.length < 5) setOptions([...options, ""]);
  }

  function removeOption(index: number) {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
  }

  function addCriterion() {
    if (criteria.length < 7) setCriteria([...criteria, { name: "", weight: 3 }]);
  }

  function removeCriterion(index: number) {
    if (criteria.length > 1) setCriteria(criteria.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    const filteredOptions = options.filter((o) => o.trim());
    const filteredCriteria = criteria.filter((c) => c.name.trim());

    if (!title.trim() || filteredOptions.length < 2 || filteredCriteria.length < 1) return;

    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    const { data: decision, error } = await supabase
      .from("decisions")
      .insert({
        user_id: user.id,
        title: title.trim(),
        deadline: deadline || null,
        area: area || null,
        cost_of_waiting: costOfWaiting.trim() || null,
      })
      .select("id")
      .single();

    if (error || !decision) {
      setSaving(false);
      return;
    }

    await supabase.from("decision_options").insert(
      filteredOptions.map((name) => ({
        decision_id: decision.id,
        name: name.trim(),
      }))
    );

    await supabase.from("decision_criteria").insert(
      filteredCriteria.map((c) => ({
        decision_id: decision.id,
        name: c.name.trim(),
        weight: c.weight,
      }))
    );

    setSaving(false);
    resetForm();
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Nowa decyzja
      </Button>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) resetForm();
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nowa decyzja</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>O czym decydujesz?</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="np. Nadpłata kredytu vs inwestycja"
              />
            </div>

            <div className="space-y-2">
              <Label>Obszar życia (opcjonalnie)</Label>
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

            <div className="space-y-2">
              <Label>Do kiedy chcesz zdecydować?</Label>
              <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Jaki jest koszt czekania jeszcze tydzień?</Label>
              <Textarea
                value={costOfWaiting}
                onChange={(e) => setCostOfWaiting(e.target.value)}
                placeholder="Co tracisz, odkładając tę decyzję?"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Opcje do rozważenia (2–5)</Label>
              {options.map((opt, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    value={opt}
                    onChange={(e) => {
                      const updated = [...options];
                      updated[i] = e.target.value;
                      setOptions(updated);
                    }}
                    placeholder={`Opcja ${i + 1}`}
                  />
                  {options.length > 2 && (
                    <Button size="icon" variant="ghost" onClick={() => removeOption(i)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {options.length < 5 && (
                <Button size="sm" variant="outline" onClick={addOption}>
                  <Plus className="h-4 w-4 mr-1" />
                  Dodaj opcję
                </Button>
              )}
            </div>

            <div className="space-y-2">
              <Label>Kryteria oceny (1–7)</Label>
              {criteria.map((c, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    value={c.name}
                    onChange={(e) => {
                      const updated = [...criteria];
                      updated[i] = { ...updated[i], name: e.target.value };
                      setCriteria(updated);
                    }}
                    placeholder={`Kryterium ${i + 1}`}
                    className="flex-1"
                  />
                  <select
                    value={c.weight}
                    onChange={(e) => {
                      const updated = [...criteria];
                      updated[i] = { ...updated[i], weight: parseInt(e.target.value) };
                      setCriteria(updated);
                    }}
                    className="w-20 rounded-md border bg-background px-2 py-2 text-sm"
                    title="Waga"
                  >
                    {[1, 2, 3, 4, 5].map((w) => (
                      <option key={w} value={w}>
                        Waga {w}
                      </option>
                    ))}
                  </select>
                  {criteria.length > 1 && (
                    <Button size="icon" variant="ghost" onClick={() => removeCriterion(i)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {criteria.length < 7 && (
                <Button size="sm" variant="outline" onClick={addCriterion}>
                  <Plus className="h-4 w-4 mr-1" />
                  Dodaj kryterium
                </Button>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleSubmit}
              disabled={
                saving ||
                !title.trim() ||
                options.filter((o) => o.trim()).length < 2 ||
                criteria.filter((c) => c.name.trim()).length < 1
              }
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Utwórz decyzję
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
