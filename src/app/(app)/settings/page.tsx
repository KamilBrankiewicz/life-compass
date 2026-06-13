"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Download, LogOut, Loader2 } from "lucide-react";

const TABLES = [
  "wheel_of_life_entries",
  "goals",
  "action_items",
  "weekly_checkins",
  "avoided_items",
  "health_reminders",
  "decisions",
  "decision_options",
  "decision_criteria",
  "decision_scores",
  "needs_discoveries",
  "quarterly_reviews",
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    const supabase = createClient();

    const allData: Record<string, unknown[]> = {};

    for (const table of TABLES) {
      const { data } = await supabase.from(table).select("*");
      allData[table] = data ?? [];
    }

    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();

    for (const [table, rows] of Object.entries(allData)) {
      zip.file(`${table}.json`, JSON.stringify(rows, null, 2));
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `life-compass-export-${new Date().toISOString().split("T")[0]}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Ustawienia</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Eksport danych</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Pobierz wszystkie swoje dane jako ZIP z plikami JSON. Twoje dane
            należą do Ciebie.
          </p>
          <Button onClick={handleExport} disabled={exporting}>
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Eksportuj dane
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Konto</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Wyloguj się
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
