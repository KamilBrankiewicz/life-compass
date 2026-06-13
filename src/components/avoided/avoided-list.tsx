"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { AvoidedItem } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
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
  Clock,
  CalendarPlus,
  ShieldAlert,
  Loader2,
} from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  family: "#ec4899",
  health: "#22c55e",
  work: "#6366f1",
  other: "#94a3b8",
};

const CATEGORY_LABELS: Record<string, string> = {
  family: "Rodzina",
  health: "Zdrowie",
  work: "Praca",
  other: "Inne",
};

interface AvoidedListProps {
  activeItems: AvoidedItem[];
  resolvedItems: AvoidedItem[];
}

export function AvoidedList({ activeItems, resolvedItems }: AvoidedListProps) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [postponeId, setPostponeId] = useState<string | null>(null);
  const [postponeReason, setPostponeReason] = useState("");
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("other");
  const [interval, setInterval] = useState("7");

  async function handleAdd() {
    if (!title.trim()) return;
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("avoided_items").insert({
      user_id: user.id,
      title: title.trim(),
      description: description.trim() || null,
      category,
      resurface_interval_days: parseInt(interval) || 7,
    });

    setTitle("");
    setDescription("");
    setCategory("other");
    setInterval("7");
    setAddOpen(false);
    setSaving(false);
    router.refresh();
  }

  async function resolve(id: string) {
    const supabase = createClient();
    await supabase
      .from("avoided_items")
      .update({ resolved_at: new Date().toISOString() })
      .eq("id", id);
    router.refresh();
  }

  async function postponeWeek(id: string) {
    if (!postponeReason.trim()) return;
    const item = activeItems.find((i) => i.id === id);
    const supabase = createClient();
    await supabase
      .from("avoided_items")
      .update({
        last_surfaced_at: new Date().toISOString(),
        postpone_count: (item?.postpone_count ?? 0) + 1,
      })
      .eq("id", id);
    setPostponeId(null);
    setPostponeReason("");
    router.refresh();
  }

  async function postponeTomorrow(id: string) {
    const supabase = createClient();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() - 6);
    await supabase
      .from("avoided_items")
      .update({ last_surfaced_at: tomorrow.toISOString() })
      .eq("id", id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Odkładane sprawy
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Rzeczy, które wracają same — żebyś o nich nie zapomniał.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Dodaj
        </Button>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">
            Aktywne ({activeItems.length})
          </TabsTrigger>
          <TabsTrigger value="resolved">
            Rozwiązane ({resolvedItems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-3 mt-4">
          {activeItems.length === 0 ? (
            <div className="text-center py-12">
              <ShieldAlert className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                Nie masz odkładanych spraw. Dobrze?
              </p>
            </div>
          ) : (
            activeItems.map((item) => {
              const pc = item.postpone_count ?? 0;
              const escalationClass =
                pc >= 5
                  ? "border-red-500/50 bg-red-500/5"
                  : pc >= 3
                    ? "border-yellow-500/50 bg-yellow-500/5"
                    : "";
              return (
              <Card key={item.id} className={escalationClass}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-medium text-sm">
                          {item.title}
                        </span>
                        <Badge
                          variant="outline"
                          style={{
                            borderColor: CATEGORY_COLORS[item.category],
                            color: CATEGORY_COLORS[item.category],
                          }}
                          className="text-xs"
                        >
                          {CATEGORY_LABELS[item.category]}
                        </Badge>
                        {pc >= 3 && (
                          <Badge
                            variant="outline"
                            className={`text-xs ${pc >= 5 ? "border-red-500 text-red-500" : "border-yellow-500 text-yellow-500"}`}
                          >
                            Odkładane {pc}×
                          </Badge>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Ostatnio:{" "}
                        {new Date(item.last_surfaced_at).toLocaleDateString(
                          "pl-PL"
                        )}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => resolve(item.id)}
                        title="Zrobione"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPostponeId(item.id)}
                        title="Przesuń o tydzień"
                      >
                        <Clock className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => postponeTomorrow(item.id)}
                        title="Przypomnij jutro"
                      >
                        <CalendarPlus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="resolved" className="space-y-3 mt-4">
          {resolvedItems.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Brak rozwiązanych spraw.
            </p>
          ) : (
            resolvedItems.map((item) => (
              <Card key={item.id} className="opacity-60">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm line-through">{item.title}</span>
                    <Badge
                      variant="outline"
                      className="text-xs ml-auto"
                      style={{
                        borderColor: CATEGORY_COLORS[item.category],
                        color: CATEGORY_COLORS[item.category],
                      }}
                    >
                      {CATEGORY_LABELS[item.category]}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nowa odkładana sprawa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tytuł</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Co odkładasz?"
              />
            </div>
            <div className="space-y-2">
              <Label>Opis (opcjonalnie)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Kategoria</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Co ile dni przypominać?</Label>
              <Input
                type="number"
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
                min="1"
                max="90"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleAdd} disabled={saving || !title.trim()}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Dodaj
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={postponeId !== null}
        onOpenChange={() => {
          setPostponeId(null);
          setPostponeReason("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dlaczego przesuwasz?</DialogTitle>
          </DialogHeader>
          <Textarea
            value={postponeReason}
            onChange={(e) => setPostponeReason(e.target.value)}
            placeholder="Krótki powód..."
            rows={2}
          />
          <DialogFooter>
            <Button
              onClick={() => postponeId && postponeWeek(postponeId)}
              disabled={!postponeReason.trim()}
            >
              Przesuń o tydzień
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
