import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Scissors,
  Store,
  MessageCircleMore,
  Wallet,
  Sparkles,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  feature?: "FINANCIAL" | "ASSISTANT";
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/app", label: "Início", icon: LayoutDashboard },
  { href: "/app/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/app/clientes", label: "Clientes", icon: Users },
  { href: "/app/servicos", label: "Serviços", icon: Scissors },
  { href: "/app/financeiro", label: "Financeiro", icon: Wallet, feature: "FINANCIAL" },
  { href: "/app/assistente", label: "Assistente", icon: MessageCircleMore, feature: "ASSISTANT" },
  { href: "/app/estabelecimento", label: "Estabelecimento", icon: Store },
  { href: "/app/plano", label: "Plano", icon: Sparkles },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
  { href: "/app", label: "Início", icon: LayoutDashboard },
  { href: "/app/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/app/clientes", label: "Clientes", icon: Users },
  { href: "/app/financeiro", label: "Financeiro", icon: Wallet, feature: "FINANCIAL" },
  { href: "/app/estabelecimento", label: "Mais", icon: Store },
];
