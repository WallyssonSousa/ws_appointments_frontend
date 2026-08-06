import Link from "next/link";
import { Check, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PLAN_CATALOG, PLAN_ORDER } from "@/lib/plan";
import { formatCurrency } from "@/lib/utils";
import { HeroMockup } from "@/components/landing/HeroMockup";
import { Squiggle } from "@/components/landing/Squiggle";

const PROFESSIONS = [
  "barbeiros",
  "cabeleireiras",
  "manicures",
  "esteticistas",
  "tatuadores",
  "massoterapeutas",
  "podólogos",
  "designers de sobrancelha",
];

const FEATURES = [
  {
    number: "01",
    title: "Uma agenda que não deixa passar pano",
    description:
      "O mesmo motor de disponibilidade roda no seu painel, na página pública e no assistente — então não existe cenário em que dois clientes caem no mesmo horário.",
  },
  {
    number: "02",
    title: "Clientes com memória",
    description:
      "Histórico completo de atendimentos, serviço preferido e quanto cada cliente já gastou com você. Sem precisar lembrar de cabeça quem é quem.",
  },
  {
    number: "03",
    title: "Uma página só sua",
    description:
      "Um link para compartilhar no Instagram ou WhatsApp. O cliente escolhe o serviço, vê os horários livres de verdade e marca sozinho — de madrugada, se quiser.",
  },
  {
    number: "04",
    title: "Financeiro sem planilha",
    description:
      "Quanto entrou, quanto ainda está pendente, qual o ticket médio do mês. O suficiente pra decidir coisas, sem virar um segundo trabalho.",
  },
  {
    number: "05",
    title: "Um assistente que não inventa",
    description:
      "Respostas por fluxo, configuradas por você — sem IA generativa dando resposta errada pro seu cliente às 23h de um domingo.",
  },
];

const STEPS = [
  { title: "Você cria sua agenda", description: "Nome do negócio, serviços, horários. Cinco minutos, sem manual." },
  { title: "Compartilha o link", description: "Um só, pra sempre — cola na bio, no status, onde quiser." },
  { title: "Os agendamentos chegam sozinhos", description: "Você só confirma, atende, e vê o dia organizado ao acordar." },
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
    <div className="flex flex-1 flex-col overflow-x-clip bg-background">
      <header className="flex items-center justify-between px-5 py-6 sm:px-10">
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
        {/* HERO — assimétrico, texto à esquerda, colagem de UI real à direita */}
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-8 sm:px-10 sm:pb-24 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-label text-primary">Feito pra quem atende, não pra quem programa</p>
            <h1 className="text-display mt-4 max-w-xl">
              Sua agenda,{" "}
              <span className="hand-underline relative inline-block">
                <span style={{ fontStyle: "italic" }}>finalmente</span>
                <Squiggle className="text-primary" />
              </span>{" "}
              organizada.
            </h1>
            <p className="text-subtitle mt-5 max-w-md">
              Agenda online pra barbeiros, cabeleireiras, manicures e outros profissionais que
              vivem de horário marcado — sem planilha, sem grupo de WhatsApp lotado, sem cliente
              esquecido.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <Link href="/register">
                <Button size="lg">Criar minha agenda grátis</Button>
              </Link>
              <Link href="/login" className="text-sm font-medium text-secondary hover:text-foreground">
                Já tenho uma conta →
              </Link>
            </div>
            <p className="text-caption mt-4">Grátis pra começar. Sem cartão de crédito.</p>
          </div>

          <HeroMockup />
        </section>

        {/* FAIXA EDITORIAL — profissões, sem logos falsos */}
        <section className="grain border-y border-border bg-muted/50 py-5">
          <div className="flex overflow-hidden">
            <div className="marquee-track flex shrink-0 items-center gap-8 whitespace-nowrap pr-8">
              {[...PROFESSIONS, ...PROFESSIONS].map((p, i) => (
                <span key={i} className="flex items-center gap-8 text-[1.35rem] italic text-secondary" style={{ fontFamily: "var(--font-display)" }}>
                  {p}
                  <span className="text-primary/40">·</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES — lista editorial, números grandes, sem grid de cards idêntico */}
        <section className="mx-auto max-w-3xl px-5 py-20 sm:px-10 sm:py-28">
          <h2 className="text-heading max-w-md">O que muda no seu dia a dia</h2>
          <div className="mt-10 divide-y divide-border">
            {FEATURES.map((f) => (
              <div key={f.number} className="flex gap-5 py-7 sm:gap-8">
                <span
                  className="w-14 shrink-0 text-[2.75rem] leading-none text-transparent sm:w-20 sm:text-[3.5rem]"
                  style={
                    {
                      fontFamily: "var(--font-display)",
                      fontWeight: 600,
                      WebkitTextStroke: "1.5px var(--border-strong)",
                    } as React.CSSProperties
                  }
                >
                  {f.number}
                </span>
                <div>
                  <h3 className="text-heading text-[1.15rem]">{f.title}</h3>
                  <p className="text-body mt-2 max-w-md text-secondary">{f.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* COMO FUNCIONA — linha do tempo, não cards */}
        <section className="border-t border-border bg-muted/40 px-5 py-20 sm:px-10 sm:py-24">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-heading text-center">Do zero ao primeiro agendamento em um café</h2>
            <div className="relative mt-14 grid gap-10 sm:grid-cols-3">
              <div className="absolute left-0 right-0 top-5 hidden h-px bg-border sm:block" />
              {STEPS.map((step, i) => (
                <div key={step.title} className="relative text-center sm:text-left">
                  <div className="relative z-10 mx-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-background text-sm font-semibold text-primary sm:mx-0">
                    {i + 1}
                  </div>
                  <h3 className="text-body mt-4 font-semibold">{step.title}</h3>
                  <p className="text-caption mt-1.5">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PLANOS — comparação assimétrica, plano recomendado com selo, não card igual */}
        <section className="px-5 py-20 sm:px-10 sm:py-28">
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <h2 className="text-heading">Um plano pra cada momento do seu negócio</h2>
              <p className="text-caption mt-2">Comece grátis. Evolua quando a agenda apertar.</p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              {PLAN_ORDER.map((planId) => {
                const plan = PLAN_CATALOG[planId];
                const isRecommended = planId === "professional";
                return (
                  <div
                    key={planId}
                    className={
                      isRecommended
                        ? "relative rounded-xl border border-primary bg-surface p-6 shadow-[0_20px_45px_-20px_rgba(110,31,43,0.35)] lg:-translate-y-3"
                        : "relative rounded-xl border border-border/70 bg-transparent p-6"
                    }
                  >
                    {isRecommended && (
                      <span className="paper-tag absolute -right-3 -top-3 rotate-[8deg] rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                        + escolhido
                      </span>
                    )}
                    <h3 className="text-heading text-[1.05rem]">{plan.name}</h3>
                    <p className="text-heading mt-2 text-[1.6rem]">
                      {plan.priceInCents === 0 ? "Grátis" : formatCurrency(plan.priceInCents / 100)}
                      {plan.priceInCents > 0 && <span className="text-caption font-normal">/mês</span>}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-secondary">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                          {FEATURE_LABELS[f] ?? f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/register" className="mt-6 block">
                      <Button variant={isRecommended ? "primary" : "outline"} className="w-full">
                        Escolher {plan.name}
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="border-t border-border px-5 py-20 sm:px-10 sm:py-28">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <h2 className="text-heading">
              Sua agenda merece mais do que um caderninho.
            </h2>
            <p className="text-caption mt-3 max-w-sm">
              Cinco minutos pra configurar. Zero minutos pra manter — a agenda cuida disso.
            </p>
            <Link href="/register" className="mt-7">
              <Button size="lg">Criar minha conta</Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-10 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CalendarClock className="h-4 w-4" />
            </div>
            <span className="text-body font-medium">Agenda_WS</span>
          </div>
          <p className="text-caption">
            Feito pra quem passa o dia de tesoura, escova ou máquina na mão — não na frente do computador.
          </p>
          <p className="text-caption">© {new Date().getFullYear()} Agenda_WS</p>
        </div>
      </footer>
    </div>
  );
}
