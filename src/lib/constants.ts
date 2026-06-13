export const AREAS = {
  career: { label: "Kariera", color: "#6366f1" },
  finances: { label: "Finanse", color: "#f59e0b" },
  health: { label: "Zdrowie", color: "#22c55e" },
  close_relationships: { label: "Bliskie relacje", color: "#ec4899" },
  social: { label: "Życie towarzyskie", color: "#8b5cf6" },
  personal_growth: { label: "Rozwój osobisty", color: "#06b6d4" },
  rest_fun: { label: "Odpoczynek i zabawa", color: "#f97316" },
  environment: { label: "Otoczenie", color: "#84cc16" },
} as const;

export type AreaKey = keyof typeof AREAS;
