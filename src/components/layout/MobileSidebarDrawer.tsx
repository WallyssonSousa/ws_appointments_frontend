"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";
import { useAuth } from "@/lib/auth/AuthContext";
import { planHasFeature, planLabel } from "@/lib/plan";
import { Badge } from "@/components/ui/Badge";
import { Drawer, DrawerContent } from "@/components/ui/Drawer";

export function MobileSidebarDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const pathname = usePathname();
  const { establishment } = useAuth();

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent title="Menu" className="!left-0 !right-auto sm:!max-w-xs">
        <div className="-mx-6 -mt-1 flex items-center gap-2 border-b border-border px-6 pb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <CalendarClock className="h-4.5 w-4.5" />
          </div>
          <span className="text-heading text-[1.05rem]">Agenda_WS</span>
        </div>

        <nav className="-mx-2 mt-4 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            if (item.feature && !planHasFeature(establishment, item.feature)) return null;
            const active = item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onOpenChange(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-primary/10 text-primary" : "text-secondary hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {establishment && (
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-label mb-1.5">Estabelecimento</p>
            <p className="text-body font-medium truncate">{establishment.name}</p>
            <Badge variant="muted" className="mt-2">
              Plano {planLabel(establishment.plan)}
            </Badge>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
