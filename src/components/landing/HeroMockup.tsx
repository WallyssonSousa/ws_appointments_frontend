import { CSSProperties } from "react";
import { Scissors, Clock3 } from "lucide-react";
import { Squiggle } from "./Squiggle";

function floatStyle(rotateDeg: number, delay?: string): CSSProperties {
  return {
    ["--float-rot" as unknown as string]: `${rotateDeg}deg`,
    transform: `rotate(${rotateDeg}deg)`,
    animationDelay: delay,
  } as CSSProperties;
}

export function HeroMockup() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-sm sm:max-w-md">
      {/* mancha orgânica de fundo, discreta */}
      <div
        className="absolute -inset-6 -z-10 rounded-[3rem] opacity-70 blur-2xl"
        style={{ background: "radial-gradient(60% 60% at 40% 30%, var(--accent) 0%, transparent 70%)", opacity: 0.14 }}
      />

      {/* cartão principal: dia da agenda */}
      <div
        className="float-slow absolute left-0 top-6 w-[86%] rounded-xl border border-border bg-surface p-4 shadow-[0_18px_40px_-16px_rgba(34,29,26,0.28)]"
        style={floatStyle(-2)}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-label">Hoje</p>
            <p className="text-heading text-[1.1rem]">Terça, 4 de agosto</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Scissors className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {[
            { time: "09:00", name: "Marina Duarte", service: "Corte + Escova", status: "Confirmado", tone: "success" },
            { time: "11:30", name: "Rafael Nunes", service: "Barba", status: "Agendado", tone: "default" },
            { time: "14:15", name: "Ana Beatriz", service: "Coloração", status: "Agendado", tone: "default" },
          ].map((apt) => (
            <div key={apt.time} className="flex items-center gap-3 rounded-lg border border-border/70 px-3 py-2">
              <span className="w-11 shrink-0 text-xs font-semibold tabular-nums text-secondary">{apt.time}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{apt.name}</p>
                <p className="truncate text-xs text-muted-foreground">{apt.service}</p>
              </div>
              <span
                className={
                  "shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-medium " +
                  (apt.tone === "success" ? "bg-success/10 text-success" : "bg-primary/10 text-primary")
                }
              >
                {apt.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* sticker: próximo horário */}
      <div
        className="float-slow paper-tag absolute right-0 top-0 flex h-20 w-20 flex-col items-center justify-center rounded-full border border-border bg-accent text-accent-foreground"
        style={floatStyle(6, "1.1s")}
      >
        <Clock3 className="h-4 w-4" />
        <span className="mt-0.5 text-sm font-semibold">18:30</span>
        <span className="text-[0.6rem] opacity-80">próximo</span>
      </div>

      {/* nota escrita à mão: página pública */}
      <div
        className="paper-tag absolute bottom-2 right-2 w-44 rotate-[-3deg] rounded-md border border-border bg-surface px-3 py-2.5 text-xs"
      >
        <p className="text-body font-medium">Link de agendamento sempre ativo</p>
        <p className="mt-1 text-primary" style={{ fontFamily: "var(--font-display)", fontStyle: "italic" }}>
          seus clientes marcam sozinhos
        </p>
        <Squiggle className="mt-1 h-2 w-16 text-primary/70" />
      </div>
    </div>
  );
}
