"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { useAuth } from "@/lib/auth/AuthContext";
import { planHasFeature, planLabel } from "@/lib/plan";
import { Badge } from "@/components/ui/Badge";

export function Sidebar() {
  const pathname = usePathname();
  const { establishment } = useAuth();

  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface">
      <div className="flex h-16 items-center gap-2 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <CalendarClock className="h-4.5 w-4.5" />
        </div>
        <span className="text-heading text-[1.05rem]">Agenda_WS</span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          if (item.feature && !planHasFeature(establishment, item.feature)) return null;
          const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-secondary hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {establishment && (
        <div className="border-t border-border px-4 py-4">
          <p className="text-label mb-1.5">Estabelecimento</p>
          <p className="text-body font-medium truncate">{establishment.name}</p>
          <Badge variant="muted" className="mt-2">
            Plano {planLabel(establishment.plan)}
          </Badge>
        </div>
      )}
    </aside>
  );
}
