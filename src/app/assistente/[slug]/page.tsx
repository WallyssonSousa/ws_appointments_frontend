"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Bot, Send, User } from "lucide-react";
import { assistantPublicApi } from "@/lib/api/assistant";
import { publicBookingApi } from "@/lib/api/publicBooking";
import { PublicEstablishmentProfile } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { cn } from "@/lib/utils";

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
  options?: string[];
}

export default function PublicAssistantPage() {
  const { slug } = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<PublicEstablishmentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const primaryColor = profile?.primaryColor || "#2F5D50";

  useEffect(() => {
    publicBookingApi
      .getProfile(slug)
      .then(setProfile)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Estabelecimento não encontrado."))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!profile) return;
    assistantPublicApi
      .start(slug)
      .then((res) => {
        setSessionId(res.sessionId);
        setMessages([{ role: "assistant", text: res.reply, options: res.options }]);
      })
      .catch(() => setMessages([{ role: "assistant", text: "Não foi possível iniciar o atendimento agora." }]));
  }, [profile, slug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!sessionId || !text.trim()) return;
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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingState label="Carregando assistente..." />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <ErrorState title="Página não encontrada" description={error ?? "Este link não existe."} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-6">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ background: primaryColor }}
        >
          {profile.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="text-body font-semibold">{profile.name}</p>
          <p className="text-caption">Assistente virtual</p>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 py-4 sm:px-6">
        <div className="flex-1 space-y-3 overflow-y-auto">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-2", m.role === "user" && "flex-row-reverse")}>
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                  m.role === "assistant" ? "text-white" : "bg-primary/15 text-primary"
                )}
                style={m.role === "assistant" ? { background: primaryColor } : undefined}
              >
                {m.role === "assistant" ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
              </div>
              <div className="max-w-[80%] space-y-1.5">
                <div className={cn("rounded-lg px-3.5 py-2.5 text-sm", m.role === "assistant" ? "bg-muted" : "bg-primary text-primary-foreground")}>
                  {m.text}
                </div>
                {m.options && m.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => send(opt)}
                        className="cursor-pointer rounded-full border border-border-strong px-3 py-1.5 text-xs font-medium hover:bg-muted"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Digite uma mensagem..."
            className="h-11 flex-1 rounded-md border border-border-strong bg-surface px-3.5 text-sm focus-ring"
          />
          <Button size="icon" onClick={() => send(input)} loading={sending} disabled={!sessionId} style={{ background: primaryColor }}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
