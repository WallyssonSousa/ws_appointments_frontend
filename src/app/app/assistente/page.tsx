"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Bot, User } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { assistantApi, assistantPublicApi } from "@/lib/api/assistant";
import { AssistantConfig, AssistantOptionKey } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { planHasFeature } from "@/lib/plan";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const OPTION_LABELS: Record<AssistantOptionKey, string> = {
  BOOKING: "Agendar horário",
  SERVICES: "Consultar serviços",
  PRICES: "Consultar preços",
  BUSINESS_HOURS: "Consultar horário de funcionamento",
  ADDRESS: "Consultar endereço",
  CONTACT: "Consultar contato",
  MY_APPOINTMENTS: "Consultar meus agendamentos",
};

const ALL_OPTIONS = Object.keys(OPTION_LABELS) as AssistantOptionKey[];

const MESSAGE_FIELDS: { key: keyof AssistantConfig; label: string; hint: string }[] = [
  { key: "welcomeMessage", label: "Mensagem de boas-vindas", hint: "Exibida quando o cliente inicia a conversa." },
  { key: "closingMessage", label: "Mensagem de encerramento", hint: "Exibida ao final do atendimento." },
  { key: "confirmationMessage", label: "Mensagem de confirmação", hint: "Exibida após confirmar um agendamento." },
  { key: "cancellationMessage", label: "Mensagem de cancelamento", hint: "Exibida ao cancelar um agendamento." },
  { key: "reschedulingMessage", label: "Mensagem de reagendamento", hint: "Exibida ao reagendar um horário." },
  { key: "closedMessage", label: "Mensagem de estabelecimento fechado", hint: "Exibida quando não há horários disponíveis." },
  { key: "fallbackMessage", label: "Mensagem padrão (fallback)", hint: "Exibida quando o assistente não entende a solicitação." },
];

export default function AssistantPage() {
  const { establishment } = useAuth();
  const { toast } = useToast();
  const hasAssistant = planHasFeature(establishment, "ASSISTANT");

  const [config, setConfig] = useState<AssistantConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!hasAssistant) {
      setLoading(false);
      return;
    }
    assistantApi
      .getConfig()
      .then(setConfig)
      .catch(() => setConfig(null))
      .finally(() => setLoading(false));
  }, [hasAssistant]);

  function updateField(key: keyof AssistantConfig, value: string) {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function toggleOption(option: AssistantOptionKey) {
    setConfig((prev) => {
      if (!prev) return prev;
      const enabled = prev.enabledOptions.includes(option)
        ? prev.enabledOptions.filter((o) => o !== option)
        : [...prev.enabledOptions, option];
      return { ...prev, enabledOptions: enabled };
    });
  }

  async function handleSave() {
    if (!config) return;
    setSaving(true);
    try {
      const updated = await assistantApi.updateConfig({
        welcomeMessage: config.welcomeMessage,
        closingMessage: config.closingMessage,
        confirmationMessage: config.confirmationMessage,
        cancellationMessage: config.cancellationMessage,
        reschedulingMessage: config.reschedulingMessage,
        closedMessage: config.closedMessage,
        fallbackMessage: config.fallbackMessage,
        enabledOptions: config.enabledOptions,
      });
      setConfig(updated);
      toast({ variant: "success", title: "Configuração do assistente salva" });
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível salvar" });
    } finally {
      setSaving(false);
    }
  }

  if (!hasAssistant) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Assistente virtual disponível no plano Assistente"
        description="Ofereça atendimento automático por fluxos determinísticos para seus clientes, sem IA generativa."
        action={
          <a href="/app/plano">
            <Button size="sm">Ver planos</Button>
          </a>
        }
      />
    );
  }

  if (loading) return <LoadingState label="Carregando configuração do assistente..." />;

  if (!config) return <EmptyState icon={Bot} title="Não foi possível carregar a configuração do assistente" />;

  return (
    <div className="space-y-5">
      <h2 className="text-heading">Assistente virtual</h2>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Mensagens</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {MESSAGE_FIELDS.map((field) => (
                <Textarea
                  key={field.key}
                  label={field.label}
                  hint={field.hint}
                  value={String(config[field.key] ?? "")}
                  onChange={(e) => updateField(field.key, e.target.value)}
                />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opções habilitadas</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {ALL_OPTIONS.map((option) => {
                const active = config.enabledOptions.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggleOption(option)}
                    className={cn(
                      "cursor-pointer rounded-md border px-3 py-2.5 text-left text-sm font-medium transition-colors focus-ring",
                      active ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"
                    )}
                  >
                    {OPTION_LABELS[option]}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSave} loading={saving}>
              Salvar configuração
            </Button>
          </div>
        </div>

        <div>
          <p className="text-label mb-2">Pré-visualização ao vivo</p>
          <ChatPreview slug={establishment?.slug} />
        </div>
      </div>
    </div>
  );
}

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
  options?: string[];
}

function ChatPreview({ slug }: { slug?: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function start() {
    if (!slug) return;
    setStarting(true);
    setMessages([]);
    try {
      const res = await assistantPublicApi.start(slug);
      setSessionId(res.sessionId);
      setMessages([{ role: "assistant", text: res.reply, options: res.options }]);
    } catch {
      setMessages([{ role: "assistant", text: "Não foi possível iniciar a pré-visualização agora." }]);
    } finally {
      setStarting(false);
    }
  }

  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!slug || !sessionId || !text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);
    try {
      const res = await assistantPublicApi.message(slug, sessionId, text);
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply, options: res.options }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "Ocorreu um erro. Tente novamente." }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="flex h-[560px] flex-col overflow-hidden">
      <CardHeader>
        <CardTitle className="text-sm">Simulação do assistente</CardTitle>
        <Button variant="ghost" size="sm" onClick={start}>
          Reiniciar
        </Button>
      </CardHeader>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {starting ? (
          <LoadingState label="Iniciando conversa..." />
        ) : (
          messages.map((m, i) => (
            <div key={i} className={cn("flex gap-2", m.role === "user" && "flex-row-reverse")}>
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                  m.role === "assistant" ? "bg-accent/15 text-accent" : "bg-primary/15 text-primary"
                )}
              >
                {m.role === "assistant" ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
              </div>
              <div className="max-w-[80%] space-y-1.5">
                <div
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm",
                    m.role === "assistant" ? "bg-muted text-foreground" : "bg-primary text-primary-foreground"
                  )}
                >
                  {m.text}
                </div>
                {m.options && m.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => send(opt)}
                        className="cursor-pointer rounded-full border border-border-strong px-2.5 py-1 text-xs font-medium hover:bg-muted"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <div className="flex items-center gap-2 border-t border-border p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Digite uma mensagem..."
          className="h-9 flex-1 rounded-md border border-border-strong bg-surface px-3 text-sm focus-ring"
        />
        <Button size="icon" onClick={() => send(input)} loading={sending} disabled={!sessionId}>
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
