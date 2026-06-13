import { z } from "zod";

const areaScore = z.number().int().min(1).max(10);

export const wheelEntrySchema = z.object({
  career: areaScore,
  finances: areaScore,
  health: areaScore,
  close_relationships: areaScore,
  social: areaScore,
  personal_growth: areaScore,
  rest_fun: areaScore,
  environment: areaScore,
  note: z.string().optional(),
});

export type WheelEntryInput = z.infer<typeof wheelEntrySchema>;

export const AREA_KEYS = [
  "career",
  "finances",
  "health",
  "close_relationships",
  "social",
  "personal_growth",
  "rest_fun",
  "environment",
] as const;

export const goalSchema = z.object({
  title: z.string().min(1, "Tytuł jest wymagany"),
  specific: z.string().min(1, "Opisz co dokładnie chcesz osiągnąć"),
  measurable: z.string().min(1, "Po czym poznasz, że cel jest osiągnięty?"),
  achievable_note: z.string().optional(),
  relevant_to: z.string().optional(),
  deadline: z.string().optional(),
  area: z.enum([
    "career",
    "finances",
    "health",
    "close_relationships",
    "social",
    "personal_growth",
    "rest_fun",
    "environment",
  ]),
});

export type GoalInput = z.infer<typeof goalSchema>;

export const actionItemSchema = z.object({
  text: z.string().min(1, "Treść kroku jest wymagana"),
  due_date: z.string().optional(),
  goal_id: z.string().uuid().optional(),
});

export type ActionItemInput = z.infer<typeof actionItemSchema>;
