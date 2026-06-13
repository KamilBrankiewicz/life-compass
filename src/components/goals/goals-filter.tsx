"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "active", label: "Aktywne" },
  { value: "done", label: "Zakończone" },
  { value: "paused", label: "Wstrzymane" },
  { value: "abandoned", label: "Porzucone" },
  { value: "all", label: "Wszystkie" },
];

interface GoalsFilterProps {
  current: string;
}

export function GoalsFilter({ current }: GoalsFilterProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {FILTERS.map((filter) => (
        <Link
          key={filter.value}
          href={`/goals?status=${filter.value}`}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
            current === filter.value
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {filter.label}
        </Link>
      ))}
    </div>
  );
}
