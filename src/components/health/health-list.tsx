"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { HealthReminder } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Check,
  HeartPulse,
  Copy,
  Loader2,
  X,
  Undo2,
} from "lucide-react";

interface HealthListProps {
  upcoming: HealthReminder[];
  completed: HealthReminder[];
}

export function HealthList({ upcoming, completed }: HealthListProps) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [addToAvoided, setAddToAvoided] = useState(false);

  const [newQuestions, setNewQuestions] = useState<Record<string, string>>({});

  async function handleAdd() {
    if (!title.trim()) return;
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("health_reminders").insert({
      user_id: user.id,
      title: title.trim(),
      due_date: dueDate || null,
      notes: notes.trim() || null,
      questions: [],
    });

    if (addToAvoided) {
      await supabase.from("avoided_items").insert({
        user_id: user.id,
        title: title.trim(),
        category: "health",
        resurface_interval_days: 7,
      });
    }

    setTitle("");
    setDueDate("");
    setNotes("");
    setAddToAvoided(false);
    setAddOpen(false);
    setSaving(false);
    router.refresh();
  }

  async function toggleDone(item: HealthReminder) {
    const supabase = createClient();
    await supabase
      .from("health_reminders")
      .update({ done_at: item.done_at ? null : new Date().toISOString() })
      .eq("id", item.id);
    router.refresh();
  }

  async function addQuestion(id: string) {
    const q = newQuestions[id]?.trim();
    if (!q) return;
    const supabase = createClient();
    const item = upcoming.find((i) => i.id === id);
    if (!item) return;
    const questions = [...(item.questions ?? []), q];
    await supabase
      .from("health_reminders")
      .update({ questions })
      .eq("id", id);
    setNewQuestions((prev) => ({ ...prev, [id]: "" }));
    router.refresh();
  }

  async function removeQuestion(id: string, index: number) {
    const supabase = createClient();
    const item = upcoming.find((i) => i.id === id);
    if (!item) return;
    const questions = (item.questions ?? []).filter((_, i) => i !== index);
    await supabase
      .from("health_reminders")
      .update({ questions })
      .eq("id", id);
    router.refresh();
  }

  function copyQuestions(item: HealthReminder) {
    if (!item.questions?.length) return;
    const text = item.questions
      .map((q, i) => `${i + 1}. ${q}`)
      .join("\n");
    navigator.clipboard.writeText(
      `Pytania do lekarza — ${item.title}:\n\n${text}`
    );
    setCopied(item.id);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Zdrowie</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Badania, wizyty i pytania do lekarza.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj
        </Button>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">
            Nadchodzące ({upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="done">
            Zrobione ({completed.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-3 mt-4">
          {upcoming.length === 0 ? (
            <div className="text-center py-12">
              <HeartPulse className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                Brak zaplanowanych wizyt. Może pora na kontrolne badania?
              </p>
            </div>
          ) : (
            upcoming.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-sm">{item.title}</p>
                      {item.due_date && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(item.due_date).toLocaleDateString("pl-PL", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      )}
                      {item.notes && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleDone(item)}
                    >
                      <Check className="h-3 w-3" />
                    </Button>
                  </div>

                  {(item.questions?.length ?? 0) > 0 && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-muted-foreground">
                          Pytania do lekarza
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs h-7"
                          onClick={() => copyQuestions(item)}
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          {copied === item.id ? "Skopiowano" : "Kopiuj"}
                        </Button>
                      </div>
                      <ul className="space-y-1">
                        {item.questions!.map((q, i) => (
                          <li
                            key={i}
                            className="flex items-center justify-between text-sm bg-muted/50 rounded px-2 py-1"
                          >
                            <span>
                              {i + 1}. {q}
                            </span>
                            <button
                              onClick={() => removeQuestion(item.id, i)}
                              className="text-muted-foreground hover:text-destructive ml-2"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Input
                      placeholder="Nowe pytanie..."
                      value={newQuestions[item.id] ?? ""}
                      onChange={(e) =>
                        setNewQuestions((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) =>
                        e.key === "Enter" && addQuestion(item.id)
                      }
                      className="text-sm"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addQuestion(item.id)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="done" className="space-y-3 mt-4">
          {completed.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Brak zakończonych wizyt.
            </p>
          ) : (
            completed.map((item) => (
              <Card key={item.id} className="opacity-60">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <span className="text-sm line-through">{item.title}</span>
                    {item.done_at && (
                      <span className="text-xs text-muted-foreground ml-2">
                        {new Date(item.done_at).toLocaleDateString("pl-PL")}
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleDone(item)}
                  >
                    <Undo2 className="h-3 w-3" />
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nowa wizyta / badanie</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tytuł</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="np. Dentysta — przegląd"
              />
            </div>
            <div className="space-y-2">
              <Label>Data (opcjonalnie)</Label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Notatki (opcjonalnie)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={addToAvoided}
                onChange={(e) => setAddToAvoided(e.target.checked)}
                className="rounded border-input"
              />
              <span className="text-sm text-muted-foreground">
                Dodaj też do odkładanych spraw
              </span>
            </label>
          </div>
          <DialogFooter>
            <Button onClick={handleAdd} disabled={saving || !title.trim()}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Dodaj
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
