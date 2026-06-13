"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Decision, DecisionOption, DecisionCriteria, DecisionScore } from "@/lib/types";
import { AREAS, type AreaKey } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ChevronDown, ChevronUp, CheckCircle2, Clock, Pause } from "lucide-react";

interface DecisionCardProps {
  decision: Decision;
}

interface MatrixData {
  options: DecisionOption[];
  criteria: DecisionCriteria[];
  scores: DecisionScore[];
}

export function DecisionCard({ decision }: DecisionCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [matrix, setMatrix] = useState<MatrixData | null>(null);
  const [localScores, setLocalScores] = useState<Record<string, number>>({});
  const [decideDialog, setDecideDialog] = useState(false);
  const [finalChoice, setFinalChoice] = useState("");
  const [finalReason, setFinalReason] = useState("");
  const [reviewDialog, setReviewDialog] = useState(false);
  const [reviewScore, setReviewScore] = useState(3);
  const [reviewNote, setReviewNote] = useState("");

  const area = decision.area ? AREAS[decision.area as AreaKey] : null;
  const isOverdue = decision.deadline && new Date(decision.deadline) < new Date() && decision.status === "open";

  const loadMatrix = useCallback(async () => {
    const supabase = createClient();
    const [{ data: opts }, { data: crit }, { data: scrs }] = await Promise.all([
      supabase.from("decision_options").select("*").eq("decision_id", decision.id),
      supabase.from("decision_criteria").select("*").eq("decision_id", decision.id),
      supabase.from("decision_scores").select("*").in(
        "option_id",
        (await supabase.from("decision_options").select("id").eq("decision_id", decision.id)).data?.map((o) => o.id) ?? []
      ),
    ]);
    const data = {
      options: (opts ?? []) as DecisionOption[],
      criteria: (crit ?? []) as DecisionCriteria[],
      scores: (scrs ?? []) as DecisionScore[],
    };
    setMatrix(data);
    const scoreMap: Record<string, number> = {};
    for (const s of data.scores) {
      scoreMap[`${s.option_id}_${s.criteria_id}`] = s.score;
    }
    setLocalScores(scoreMap);
  }, [decision.id]);

  useEffect(() => {
    if (expanded && !matrix) {
      loadMatrix();
    }
  }, [expanded, matrix, loadMatrix]);

  function getScore(optionId: string, criteriaId: string): number {
    return localScores[`${optionId}_${criteriaId}`] ?? 3;
  }

  function calculateWeightedTotal(optionId: string): number {
    if (!matrix) return 0;
    let total = 0;
    let weightSum = 0;
    for (const c of matrix.criteria) {
      const score = getScore(optionId, c.id);
      total += score * c.weight;
      weightSum += c.weight;
    }
    return weightSum > 0 ? total / weightSum : 0;
  }

  async function updateScore(optionId: string, criteriaId: string, score: number) {
    const key = `${optionId}_${criteriaId}`;
    setLocalScores((prev) => ({ ...prev, [key]: score }));

    const supabase = createClient();
    const existing = matrix?.scores.find(
      (s) => s.option_id === optionId && s.criteria_id === criteriaId
    );
    if (existing) {
      await supabase.from("decision_scores").update({ score }).eq("id", existing.id);
    } else {
      const { data } = await supabase
        .from("decision_scores")
        .insert({ option_id: optionId, criteria_id: criteriaId, score })
        .select("*")
        .single();
      if (data && matrix) {
        setMatrix({ ...matrix, scores: [...matrix.scores, data as DecisionScore] });
      }
    }
  }

  async function handleDecide() {
    if (!finalChoice.trim()) return;
    const supabase = createClient();
    await supabase
      .from("decisions")
      .update({
        status: "decided",
        final_choice: finalChoice.trim(),
        final_reason: finalReason.trim() || null,
        decided_at: new Date().toISOString(),
      })
      .eq("id", decision.id);
    setDecideDialog(false);
    router.refresh();
  }

  async function handleDefer() {
    const supabase = createClient();
    await supabase.from("decisions").update({ status: "deferred" }).eq("id", decision.id);
    router.refresh();
  }

  async function handleReview() {
    const supabase = createClient();
    await supabase
      .from("decisions")
      .update({
        review_score: reviewScore,
        review_note: reviewNote.trim() || null,
      })
      .eq("id", decision.id);
    setReviewDialog(false);
    router.refresh();
  }

  const ranked = matrix
    ? [...matrix.options]
        .map((o) => ({ ...o, total: calculateWeightedTotal(o.id) }))
        .sort((a, b) => b.total - a.total)
    : [];

  return (
    <Card className={isOverdue ? "border-red-500/30" : ""}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-base">{decision.title}</CardTitle>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {area && (
                <Badge variant="outline" style={{ borderColor: area.color, color: area.color }}>
                  {area.label}
                </Badge>
              )}
              <Badge
                variant="outline"
                className={
                  decision.status === "open"
                    ? "border-blue-500 text-blue-500"
                    : decision.status === "decided"
                      ? "border-green-500 text-green-500"
                      : "border-yellow-500 text-yellow-500"
                }
              >
                {decision.status === "open" ? "Otwarta" : decision.status === "decided" ? "Podjęta" : "Odroczona"}
              </Badge>
              {isOverdue && (
                <Badge variant="outline" className="border-red-500 text-red-500">
                  Po terminie
                </Badge>
              )}
              {decision.deadline && (
                <span className="text-xs text-muted-foreground">do {decision.deadline}</span>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4">
          {decision.cost_of_waiting && (
            <div className="text-sm">
              <span className="text-muted-foreground">Koszt czekania: </span>
              {decision.cost_of_waiting}
            </div>
          )}

          {decision.status === "decided" && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/5 p-3 space-y-1">
              <p className="text-sm font-medium text-green-600">
                Wybrano: {decision.final_choice}
              </p>
              {decision.final_reason && (
                <p className="text-sm text-muted-foreground">{decision.final_reason}</p>
              )}
              {decision.decided_at && (
                <p className="text-xs text-muted-foreground">
                  {new Date(decision.decided_at).toLocaleDateString("pl-PL")}
                </p>
              )}
              {decision.review_score ? (
                <p className="text-xs text-muted-foreground mt-2">
                  Ocena po czasie: {decision.review_score}/5
                  {decision.review_note && ` — ${decision.review_note}`}
                </p>
              ) : (
                decision.decided_at &&
                new Date().getTime() - new Date(decision.decided_at).getTime() > 30 * 24 * 60 * 60 * 1000 && (
                  <Button size="sm" variant="outline" className="mt-2" onClick={() => setReviewDialog(true)}>
                    Oceń tę decyzję z perspektywy czasu
                  </Button>
                )
              )}
            </div>
          )}

          {matrix && matrix.options.length > 0 && matrix.criteria.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Macierz decyzyjna</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-2 border-b text-muted-foreground font-normal">Kryterium (waga)</th>
                      {matrix.options.map((opt) => (
                        <th key={opt.id} className="p-2 border-b text-center font-medium">
                          {opt.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.criteria.map((c) => (
                      <tr key={c.id}>
                        <td className="p-2 border-b text-muted-foreground">
                          {c.name} <span className="text-xs">({c.weight})</span>
                        </td>
                        {matrix.options.map((opt) => (
                          <td key={opt.id} className="p-2 border-b text-center">
                            {decision.status === "open" ? (
                              <select
                                value={getScore(opt.id, c.id)}
                                onChange={(e) => updateScore(opt.id, c.id, parseInt(e.target.value))}
                                className="w-14 rounded border bg-background px-1 py-0.5 text-center text-sm"
                              >
                                {[1, 2, 3, 4, 5].map((v) => (
                                  <option key={v} value={v}>{v}</option>
                                ))}
                              </select>
                            ) : (
                              <span>{getScore(opt.id, c.id)}</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="font-medium">
                      <td className="p-2 border-t">Wynik ważony</td>
                      {ranked.map((opt) => (
                        <td
                          key={opt.id}
                          className={`p-2 border-t text-center ${
                            ranked[0]?.id === opt.id ? "text-green-600" : ""
                          }`}
                        >
                          {opt.total.toFixed(1)}
                        </td>
                      ))}
                    </tr>
                  </tfoot>
                </table>
              </div>

              {ranked.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Ranking: {ranked.map((o, i) => `${i + 1}. ${o.name} (${o.total.toFixed(1)})`).join(" · ")}
                </p>
              )}
            </div>
          )}

          {decision.status === "open" && (
            <div className="flex gap-2 pt-2 border-t">
              <Button size="sm" onClick={() => setDecideDialog(true)}>
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Podejmij decyzję
              </Button>
              <Button size="sm" variant="outline" onClick={handleDefer}>
                <Pause className="h-3 w-3 mr-1" />
                Odrocz
              </Button>
            </div>
          )}
        </CardContent>
      )}

      <Dialog open={decideDialog} onOpenChange={setDecideDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Podejmij decyzję</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Co wybierasz?</label>
              {matrix?.options.map((opt) => (
                <label key={opt.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="choice"
                    value={opt.name}
                    checked={finalChoice === opt.name}
                    onChange={() => setFinalChoice(opt.name)}
                    className="accent-primary"
                  />
                  <span className="text-sm">{opt.name}</span>
                </label>
              ))}
              <Input
                value={finalChoice}
                onChange={(e) => setFinalChoice(e.target.value)}
                placeholder="Lub wpisz własną odpowiedź..."
                className="mt-2"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Dlaczego to wybrałeś? (opcjonalnie)</label>
              <Textarea
                value={finalReason}
                onChange={(e) => setFinalReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDecideDialog(false)}>Anuluj</Button>
            <Button onClick={handleDecide} disabled={!finalChoice.trim()}>Potwierdź</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Jak oceniasz tę decyzję z perspektywy czasu?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2 items-center">
              <label className="text-sm">Ocena:</label>
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  onClick={() => setReviewScore(v)}
                  className={`w-8 h-8 rounded-full text-sm font-medium border transition-colors ${
                    reviewScore === v ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-accent"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <Textarea
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Refleksja (opcjonalnie)"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button onClick={handleReview}>Zapisz</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
