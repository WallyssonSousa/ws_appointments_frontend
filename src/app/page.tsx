import Link from "next/link";
import { CalendarClock, Check, Scissors, Sparkles, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PLAN_CATALOG, PLAN_ORDER } from "@/lib/plan";
import { formatCurrency } from "@/lib/utils";

const FEATURES = [
  {
    icon: CalendarClock,
    title: "Agenda sem conflitos",
    description: "Motor de disponibilidade único que impede horários duplicados, usado no painel, na página pública e no assistente.",
  },
  {
    icon: Users,
    title: "Clientes e histórico",
    description: "Cadastro completo de clientes com histórico de atendimentos, serviços preferidos e valor gasto.",
  },
  {
    icon: Scissors,
    title: "Seus serviços, seu jeito",
    description: "Cadastre serviços com preço e duração e deixe que a agenda calcule tudo automaticamente.",
  },
  {
    icon: Wallet,
    title: "Financeiro simples",
    description: "Acompanhe o que foi recebido, o que está pendente e o ticket médio do seu negócio.",
  },
  {
    icon: Sparkles,
    title: "Assistente virtual",
    description: "Atendimento automático por fluxos determinísticos: sem inteligência artificial imprevisível, só respostas confiáveis.",
  },
];

const FEATURE_LABELS: Record<string, string> = {
  CORE_AGENDA: "Agenda, clientes e serviços",
  BASIC_HISTORY: "Histórico básico de clientes",
  FULL_HISTORY: "Histórico completo de clientes",
  BASIC_BOOKING_PAGE: "Página pública de agendamento",
  CUSTOM_BOOKING_PAGE: "Personalização da página pública",
  FINANCIAL: "Controle financeiro",
  ASSISTANT: "Assistente virtual de agendamento",
};

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="flex items-center justify-between px-4 py-5 sm:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <CalendarClock className="h-4.5 w-4.5" />
          </div>
          <span className="text-heading text-[1.05rem]">Agenda_WS</span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Entrar
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">Começar grátis</Button>
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-8 sm:py-24">
          <span className="text-label inline-block rounded-full bg-muted px-3 py-1 text-primary">
            Feito para barbeiros, cabeleireiras, manicures e esteticistas
          </span>
          <h1 className="text-display mt-5">A agenda que cuida do seu negócio para você poder cuidar dos seus clientes.</h1>
          <p className="text-subtitle mx-auto mt-5 max-w-xl">
            Agendamentos sem conflito, página pública para seus clientes marcarem sozinhos, controle financeiro e um
            assistente virtual — tudo em um só lugar.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg">Criar minha agenda grátis</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Já tenho uma conta
              </Button>
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-lg border border-border bg-surface p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-heading mt-4 text-[1.05rem]">{f.title}</h3>
                <p className="text-caption mt-1.5">{f.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-muted/40 px-4 py-16 sm:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <h2 className="text-heading">Planos para cada momento do seu negócio</h2>
              <p className="text-caption mt-2">Comece grátis e evolua conforme sua agenda cresce.</p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PLAN_ORDER.map((planId) => {
                const plan = PLAN_CATALOG[planId];
                return (
                  <div key={planId} className="flex flex-col rounded-lg border border-border bg-surface p-5">
                    <h3 className="text-heading text-[1.05rem]">{plan.name}</h3>
                    <p className="text-heading mt-2 text-[1.5rem]">
                      {plan.priceInCents === 0 ? "Grátis" : formatCurrency(plan.priceInCents / 100)}
                      {plan.priceInCents > 0 && <span className="text-caption font-normal">/mês</span>}
                    </p>
                    <ul className="mt-4 flex-1 space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                          {FEATURE_LABELS[f] ?? f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/register" className="mt-5">
                      <Button variant={planId === "professional" ? "primary" : "outline"} className="w-full">
                        Escolher {plan.name}
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-8">
          <h2 className="text-heading">Pronto para organizar sua agenda?</h2>
          <p className="text-caption mt-2">Leva menos de 5 minutos para configurar seu estabelecimento.</p>
          <Link href="/register" className="mt-6 inline-block">
            <Button size="lg">Criar minha conta</Button>
          </Link>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center sm:px-8">
        <p className="text-caption">© {new Date().getFullYear()} Agenda_WS. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}
