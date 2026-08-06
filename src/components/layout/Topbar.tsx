"use client";

import Link from "next/link";
import { LogOut, Settings, ExternalLink, Menu } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/Dropdown";

export function Topbar({ title, onMenuClick }: { title?: string; onMenuClick?: () => void }) {
  const { user, establishment, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="cursor-pointer rounded-md p-2 text-secondary hover:bg-muted lg:hidden focus-ring"
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        {title && <h1 className="text-heading text-[1.15rem] truncate">{title}</h1>}
      </div>

      <div className="flex items-center gap-3">
        {establishment && (
          <Link
            href={`/agendar/${establishment.slug}`}
            target="_blank"
            className="hidden items-center gap-1.5 rounded-md border border-border-strong px-3 py-1.5 text-xs font-medium text-secondary hover:bg-muted sm:flex"
          >
            Ver página pública
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
        <Dropdown>
          <DropdownTrigger className="flex items-center gap-2 rounded-full focus-ring">
            <Avatar name={user?.name ?? "?"} size="sm" />
          </DropdownTrigger>
          <DropdownContent>
            <div className="px-2.5 py-2">
              <p className="text-body font-medium truncate">{user?.name}</p>
              <p className="text-caption truncate">{user?.email}</p>
            </div>
            <DropdownSeparator />
            <Link href="/app/estabelecimento">
              <DropdownItem>
                <Settings className="h-4 w-4" />
                Configurações
              </DropdownItem>
            </Link>
            <DropdownSeparator />
            <DropdownItem destructive onClick={() => logout()}>
              <LogOut className="h-4 w-4" />
              Sair
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </div>
    </header>
  );
}
