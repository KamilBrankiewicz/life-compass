import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  ShieldAlert,
  HeartPulse,
  Scale,
  Lightbulb,
  CalendarRange,
  Settings,
  ChevronRight,
} from "lucide-react";

const items = [
  {
    href: "/avoided",
    label: "Odkładane sprawy",
    description: "Rzeczy, które wracają same",
    icon: ShieldAlert,
  },
  {
    href: "/health",
    label: "Zdrowie",
    description: "Badania, wizyty, pytania do lekarza",
    icon: HeartPulse,
  },
  {
    href: "/decisions",
    label: "Decyzje",
    description: "Macierz decyzyjna dla ważnych wyborów",
    icon: Scale,
  },
  {
    href: "/needs",
    label: "Odkrywanie potrzeb",
    description: "Co naprawdę potrzebujesz?",
    icon: Lightbulb,
  },
  {
    href: "/quarterly",
    label: "Refleksja kwartalna",
    description: "Przegląd co 3 miesiące",
    icon: CalendarRange,
  },
  {
    href: "/settings",
    label: "Ustawienia",
    description: "Eksport danych, powiadomienia",
    icon: Settings,
  },
];

export default function MorePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Więcej</h1>
      <div className="space-y-2">
        {items.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="hover:bg-accent/50 transition-colors">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
