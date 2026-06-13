"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AREAS, type AreaKey } from "@/lib/constants";
import type { Goal, ActionItem } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  CheckCircle2,
  Circle,
  Plus,
  ChevronDown,
  ChevronUp,
  Pause,
  XCircle,
  Trophy,
} from "lucide-react";

interface GoalCardProps {
  goal: Goal;
  actionItems: ActionItem[];
}

const STATUS_LABELS: Record<string, string> = {
  active: "Aktywny",
  done: "Zakończony",
  abandoned: "Porzucony",
  paused: "Wstrzymany",
};

export function GoalCard({ goal, actionItems }: GoalCardProps) {
  const router = useRouter();
  const area = AREAS[goal.area as AreaKey];
  const [expanded, setExpanded] = useState(false);
  const [newStep, setNewStep] = useState("");
  const [statusDialog, setStatusDialog] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");

  const doneCount = actionItems.filter((a) => a.done_at).length;
  const totalCount = actionItems.length;

  async function addStep() {
    if (!newStep.trim()) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("action_items").insert({
      text: newStep.trim(),
      goal_id: goal.id,
      user_id: user.id,
    });
    setNewStep("");
    router.refresh();
  }

  async function toggleStep(item: ActionItem) {
    const supabase = createClient();
    await supabase
      .from("action_items")
      .update({ done_at: item.done_at ? null : new Date().toISOString() })
      .eq("id", item.id);
    router.refresh();
  }

  const [showCelebration, setShowCelebration] = useState(false);

  async function changeStatus(newStatus: string) {
    if ((newStatus === "paused" || newStatus === "abandoned") && reflection.trim().length < 10) {
      return;
    }
    const supabase = createClient();
    const updates: Record<string, unknown> = {
      status: newStatus,
      status_note: reflection.trim() || null,
      status_changed_at: new Date().toISOString(),
    };
    if (newStatus === "done") {
      updates.completed_at = new Date().toISOString();
    }
    await supabase.from("goals").update(updates).eq("id", goal.id);
    setStatusDialog(null);
    setReflection("");
    if (newStatus === "done") {
      setShowCelebration(true);
    }
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-base">{goal.title}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                style={{
                  borderColor: area?.color,
                  color: area?.color,
                }}
              >
                {area?.label}
              </Badge>
              {goal.deadline && (
                <span className="text-xs text-muted-foreground">
                  do {goal.deadline}
                </span>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {totalCount > 0 && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>
                {doneCount}/{totalCount} kroków
              </span>
              <span>{Math.round((doneCount / totalCount) * 100)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${(doneCount / totalCount) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {expanded && (
          <div className="space-y-4 pt-2">
            <div className="space-y-1 text-sm">
              <p>
                <span className="text-muted-foreground">Co dokładnie: </span>
                {goal.specific}
              </p>
              <p>
                <span className="text-muted-foreground">Miara sukcesu: </span>
                {goal.measurable}
              </p>
              {goal.achievable_note && (
                <p>
                  <span className="text-muted-foreground">Realność: </span>
                  {goal.achievable_note}
                </p>
              )}
              {goal.relevant_to && (
                <p>
                  <span className="text-muted-foreground">Dlaczego ważne: </span>
                  {goal.relevant_to}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Kroki</p>
              {actionItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleStep(item)}
                  className="flex items-center gap-2 text-sm w-full text-left hover:bg-accent/50 rounded px-1 py-0.5"
                >
                  {item.done_at ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  <span className={item.done_at ? "line-through text-muted-foreground" : ""}>
                    {item.text}
                  </span>
                </button>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Nowy krok..."
                  value={newStep}
                  onChange={(e) => setNewStep(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addStep()}
                  className="text-sm"
                />
                <Button size="sm" variant="outline" onClick={addStep}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {goal.status === "active" && (
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStatusDialog("done")}
                >
                  <Trophy className="h-3 w-3 mr-1" />
                  Zakończ
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStatusDialog("paused")}
                >
                  <Pause className="h-3 w-3 mr-1" />
                  Wstrzymaj
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setStatusDialog("abandoned")}
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Porzuć
                </Button>
              </div>
            )}
          </div>
        )}

        <Dialog
          open={statusDialog !== null}
          onOpenChange={() => setStatusDialog(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {statusDialog === "done" && "Cel osiągnięty!"}
                {statusDialog === "paused" && "Wstrzymaj cel"}
                {statusDialog === "abandoned" && "Porzuć cel"}
              </DialogTitle>
            </DialogHeader>
            {statusDialog === "done" && (
              <p className="text-sm text-muted-foreground">
                Gratulacje! Co było najtrudniejsze w realizacji tego celu?
              </p>
            )}
            {statusDialog === "paused" && (
              <p className="text-sm text-muted-foreground">
                Wstrzymanie to świadoma decyzja, nie porażka. Dlaczego teraz to wstrzymujesz?
              </p>
            )}
            {statusDialog === "abandoned" && (
              <p className="text-sm text-muted-foreground">
                Porzucenie celu to odwaga, nie słabość. Co sprawiło, że rezygnujesz?
              </p>
            )}
            <Textarea
              placeholder={
                statusDialog === "done"
                  ? "Krótka refleksja (opcjonalnie)"
                  : "Dlaczego? (min. 10 znaków)"
              }
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={3}
            />
            {(statusDialog === "paused" || statusDialog === "abandoned") &&
              reflection.trim().length > 0 &&
              reflection.trim().length < 10 && (
                <p className="text-xs text-destructive">
                  Napisz przynajmniej 10 znaków.
                </p>
              )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setStatusDialog(null)}
              >
                Anuluj
              </Button>
              <Button
                onClick={() => changeStatus(statusDialog!)}
                disabled={
                  (statusDialog === "paused" || statusDialog === "abandoned") &&
                  reflection.trim().length < 10
                }
              >
                Potwierdź
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showCelebration} onOpenChange={setShowCelebration}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cel osiągnięty!</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              „{goal.title}" — zrobione. Warto docenić ten moment.
            </p>
            <DialogFooter>
              <Button onClick={() => setShowCelebration(false)}>Zamknij</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
