"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AREAS, type AreaKey } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import type { NeedDiscovery } from "@/lib/types";

interface NeedsHistoryProps {
  discoveries: NeedDiscovery[];
}

export function NeedsHistory({ discoveries }: NeedsHistoryProps) {
  if (discoveries.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Historia odkrytych potrzeb</h2>
      <div className="space-y-3">
        {discoveries.map((d) => {
          const area = d.area ? AREAS[d.area as AreaKey] : null;
          return (
            <Card key={d.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                  {new Date(d.created_at).toLocaleDateString("pl-PL")}
                  {area && (
                    <Badge variant="outline" style={{ borderColor: area.color, color: area.color }} className="text-xs">
                      {area.label}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Chcę: </span>
                  {d.initial_solution}
                </p>
                {d.discovered_need && (
                  <p>
                    <span className="text-muted-foreground">Potrzeba: </span>
                    <strong>{d.discovered_need}</strong>
                  </p>
                )}
                {d.why_important && (
                  <p>
                    <span className="text-muted-foreground">Dlaczego: </span>
                    {d.why_important}
                  </p>
                )}
                {d.alternatives && (
                  <p>
                    <span className="text-muted-foreground">Alternatywy: </span>
                    {d.alternatives}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
