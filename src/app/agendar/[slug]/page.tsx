"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { CalendarClock, Check, ChevronLeft, Clock, MapPin, Phone } from "lucide-react";
import { publicBookingApi } from "@/lib/api/publicBooking";
import { PublicEstablishmentProfile, Service } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Calendar } from "@/components/ui/Calendar";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { cn, formatCurrency, formatDateLong, todayISO } from "@/lib/utils";

type Step = "service" | "datetime" | "details" | "success";

function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function PublicBookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<PublicEstablishmentProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [slots, setSlots] = useState<{ startTime: string }[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const primaryColor = profile?.primaryColor || "#6E1F2B";

  useEffect(() => {
    Promise.all([publicBookingApi.getProfile(slug), publicBookingApi.getServices(slug)])
      .then(([p, s]) => {
        setProfile(p);
        setServices(s);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Estabelecimento não encontrado."))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!selectedService || step !== "datetime") return;
    setSlotsLoading(true);
    setSelectedSlot(null);
    publicBookingApi
      .getAvailability(slug, selectedService.id, toDateStr(selectedDate))
      .then((res) => {
        setSlots(res.closed ? [] : res.slots);
        setClosed(res.closed);
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [slug, selectedService, selectedDate, step]);

  const canSubmit = useMemo(() => name.trim() && phone.trim(), [name, phone]);

  async function handleSubmit() {
    if (!selectedService || !selectedSlot) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await publicBookingApi.createAppointment(slug, {
        serviceId: selectedService.id,
        date: toDateStr(selectedDate),
        startTime: selectedSlot,
        customerName: name,
        customerPhone: phone,
        customerEmail: email || undefined,
        notes: notes || undefined,
      });
      setStep("success");
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Não foi possível concluir o agendamento. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingState label="Carregando página de agendamento..." />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <ErrorState title="Página não encontrada" description={error ?? "Este link de agendamento não existe."} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header
        className="border-b border-border px-4 py-8 sm:px-8"
        style={{ background: `linear-gradient(135deg, ${primaryColor}14, transparent)` }}
      >
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold text-white"
              style={{ background: primaryColor }}
            >
              {profile.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-heading text-[1.4rem]">{profile.name}</h1>
              {profile.description && <p className="text-caption mt-0.5 max-w-md">{profile.description}</p>}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-caption">
            {profile.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {profile.address}
                {profile.city ? `, ${profile.city}` : ""}
              </span>
            )}
            {profile.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" /> {profile.phone}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
        {step === "service" && (
          <div className="space-y-4">
            <h2 className="text-heading text-[1.15rem]">Escolha um serviço</h2>
            {services.length === 0 ? (
              <p className="text-caption">Nenhum serviço disponível no momento.</p>
            ) : (
              <div className="space-y-2">
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSelectedService(s);
                      setStep("datetime");
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-border bg-surface px-4 py-3.5 text-left transition-colors hover:border-border-strong focus-ring"
                  >
                    <div>
                      <p className="text-body font-medium">{s.name}</p>
                      {s.description && <p className="text-caption mt-0.5">{s.description}</p>}
                      <p className="text-caption mt-1 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {s.durationMinutes} min
                      </p>
                    </div>
                    <span className="text-body font-semibold shrink-0" style={{ color: primaryColor }}>
                      {formatCurrency(s.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === "datetime" && selectedService && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setStep("service")}
              className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-secondary hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Trocar serviço
            </button>
            <h2 className="text-heading text-[1.15rem]">Escolha data e horário</h2>
            <div className="rounded-lg border border-border bg-surface p-4">
              <Calendar selected={selectedDate} onSelect={setSelectedDate} />
            </div>
            <div>
              <p className="text-label mb-2">{formatDateLong(toDateStr(selectedDate))}</p>
              {slotsLoading ? (
                <LoadingState label="Buscando horários..." />
              ) : closed || slots.length === 0 ? (
                <p className="text-caption rounded-md border border-dashed border-border px-3 py-4 text-center">
                  Nenhum horário disponível nessa data. Tente outra data.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((slot) => (
                    <button
                      key={slot.startTime}
                      type="button"
                      onClick={() => setSelectedSlot(slot.startTime)}
                      className={cn(
                        "cursor-pointer rounded-md border px-2 py-2 text-sm font-medium transition-colors focus-ring",
                        selectedSlot === slot.startTime ? "text-white" : "border-border hover:bg-muted"
                      )}
                      style={selectedSlot === slot.startTime ? { background: primaryColor, borderColor: primaryColor } : undefined}
                    >
                      {slot.startTime}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button className="w-full" disabled={!selectedSlot} onClick={() => setStep("details")} style={{ background: primaryColor }}>
              Continuar
            </Button>
          </div>
        )}

        {step === "details" && selectedService && selectedSlot && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setStep("datetime")}
              className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-secondary hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Trocar data e horário
            </button>
            <h2 className="text-heading text-[1.15rem]">Seus dados</h2>

            <div className="rounded-lg border border-border bg-surface p-4 text-sm">
              <p className="font-medium">{selectedService.name}</p>
              <p className="text-caption mt-1 capitalize">
                {formatDateLong(toDateStr(selectedDate))} às {selectedSlot}
              </p>
            </div>

            <div className="space-y-3">
              <Input label="Nome completo" required value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Telefone / WhatsApp" required value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="E-mail (opcional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="Observações (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            {submitError && <p className="text-sm text-destructive">{submitError}</p>}

            <Button className="w-full" disabled={!canSubmit} loading={submitting} onClick={handleSubmit} style={{ background: primaryColor }}>
              Confirmar agendamento
            </Button>
          </div>
        )}

        {step === "success" && selectedService && (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
              <Check className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-heading text-[1.25rem]">Agendamento confirmado!</h2>
              <p className="text-body mt-2 max-w-sm">
                {selectedService.name} em <span className="capitalize">{formatDateLong(toDateStr(selectedDate))}</span> às {selectedSlot}.
              </p>
              <p className="text-caption mt-1">Você receberá a confirmação em breve.</p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setStep("service");
                setSelectedService(null);
                setSelectedSlot(null);
                setName("");
                setPhone("");
                setEmail("");
                setNotes("");
              }}
            >
              <CalendarClock className="h-4 w-4" />
              Fazer novo agendamento
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
