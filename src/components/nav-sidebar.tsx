"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Target,
  CircleDot,
  ClipboardCheck,
  ShieldAlert,
  HeartPulse,
  Scale,
  Lightbulb,
  CalendarRange,
  Settings,
  Compass,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const MAIN_ITEMS = [
  { href: "/", label: "Pulpit", icon: LayoutDashboard },
  { href: "/wheel", label: "Koło Życia", icon: CircleDot },
  { href: "/goals", label: "Cele", icon: Target },
  { href: "/checkin", label: "Check-in", icon: ClipboardCheck },
];

const MORE_ITEMS = [
  { href: "/avoided", label: "Odkładane sprawy", icon: ShieldAlert },
  { href: "/health", label: "Zdrowie", icon: HeartPulse },
  { href: "/decisions", label: "Decyzje", icon: Scale },
  { href: "/needs", label: "Potrzeby", icon: Lightbulb },
  { href: "/quarterly", label: "Kwartalna", icon: CalendarRange },
  { href: "/settings", label: "Ustawienia", icon: Settings },
];

export function NavSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r bg-card">
      <div className="flex items-center gap-2 px-6 h-16 border-b">
        <Compass className="h-6 w-6 text-primary" />
        <span className="font-semibold text-lg">Life Compass</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {MAIN_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
        <Separator className="my-3" />
        {MORE_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Wyloguj się
        </Button>
      </div>
    </aside>
  );
}
