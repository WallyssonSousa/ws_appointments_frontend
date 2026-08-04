"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CalendarClock } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { establishmentsApi } from "@/lib/api/establishments";
import { businessHoursApi } from "@/lib/api/businessHours";
import { servicesApi } from "@/lib/api/services";
import { ApiError } from "@/lib/api/client";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { TimePicker } from "@/components/ui/TimePicker";
import { LoadingState } from "@/components/ui/States";
import { cn } from "@/lib/utils";

const STEPS = ["Seu negócio", "Contato", "Horários", "Primeiro serviço", "Tudo pronto"];
const WEEKDAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

interface DayHour {
  weekday: number;
  isClosed: boolean;
  startTime: string;
  endTime: string;
}

const DEFAULT_HOURS: DayHour[] = Array.from({ length: 7 }, (_, weekday) => ({
  weekday,
  isClosed: weekday === 0,
  startTime: "09:00",
  endTime: "18:00",
}));

export default function OnboardingPage() {
  const { establishment, loading: authLoading, refreshEstablishment } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [checking, setChecking] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [hours, setHours] = useState<DayHour[]>(DEFAULT_HOURS);
  const [serviceName, setServiceName] = useState("");
  const [servicePrice, setServicePrice] = useState("");
  const [serviceDuration, setServiceDuration] = useState("30");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (establishment) router.replace("/app");
      else setChecking(false);
    }
  }, [authLoading, establishment, router]);

  if (authLoading || checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingState label="Preparando seu onboarding..." />
      </div>
    );
  }

  async function handleCreateEstablishment() {
    setError(null);
    setSubmitting(true);
    try {
      await establishmentsApi.create({ name, description: description || undefined });
      await refreshEstablishment();
      setStep(1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível criar o estabelecimento.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveContact() {
    setError(null);
    setSubmitting(true);
    try {
      await establishmentsApi.update({ phone: phone || undefined, address: address || undefined, city: city || undefined, state: state || undefined });
      setStep(2);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível salvar os dados de contato.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveHours() {
    setError(null);
    setSubmitting(true);
    try {
      await businessHoursApi.updateWeek(
        hours.map((h) => ({
          weekday: h.weekday,
          isClosed: h.isClosed,
          startTime: h.isClosed ? null : h.startTime,
          endTime: h.isClosed ? null : h.endTime,
        }))
      );
      setStep(3);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível salvar os horários.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateService(skip: boolean) {
    setError(null);
    if (!skip) {
      const price = Number(servicePrice.replace(",", "."));
      const duration = Number(serviceDuration);
      if (!serviceName.trim() || !price || !duration) {
        setError("Preencha nome, preço e duração ou pule esta etapa.");
        return;
      }
      setSubmitting(true);
      try {
        await servicesApi.create({ name: serviceName, price, durationMinutes: duration });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Não foi possível criar o serviço.");
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
    }
    setStep(4);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-center gap-2 px-4 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <CalendarClock className="h-4.5 w-4.5" />
        </div>
        <span className="text-heading text-[1.05rem]">Agenda_WS</span>
      </header>

      <div className="mx-auto w-full max-w-lg flex-1 px-4 pb-16">
        <div className="mb-8 flex items-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  i < step ? "bg-primary text-white" : i === step ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                )}
              >
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className={cn("h-0.5 flex-1", i < step ? "bg-primary" : "bg-border")} />}
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-surface p-6">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-heading text-[1.2rem]">Conte sobre o seu negócio</h2>
                <p className="text-caption mt-1">Vamos usar essas informações na sua página de agendamento.</p>
              </div>
              <Input label="Nome do estabelecimento" required value={name} onChange={(e) => setName(e.target.value)} />
              <Textarea label="Descrição (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full" disabled={!name.trim()} loading={submitting} onClick={handleCreateEstablishment}>
                Continuar
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-heading text-[1.2rem]">Dados de contato</h2>
                <p className="text-caption mt-1">Como seus clientes podem te encontrar.</p>
              </div>
              <Input label="Telefone / WhatsApp" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input label="Endereço" value={address} onChange={(e) => setAddress(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Cidade" value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label="Estado" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full" loading={submitting} onClick={handleSaveContact}>
                Continuar
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-heading text-[1.2rem]">Horários de funcionamento</h2>
                <p className="text-caption mt-1">Você pode ajustar isso depois em Estabelecimento.</p>
              </div>
              <div className="space-y-1">
                {hours.map((day, idx) => (
                  <div key={day.weekday} className="flex flex-wrap items-center gap-3 border-b border-border py-2.5 last:border-0">
                    <div className="flex w-28 items-center gap-2">
                      <Switch
                        checked={!day.isClosed}
                        onCheckedChange={(checked) => setHours((prev) => prev.map((d, i) => (i === idx ? { ...d, isClosed: !checked } : d)))}
                      />
                      <span className="text-sm font-medium">{WEEKDAY_NAMES[day.weekday]}</span>
                    </div>
                    {!day.isClosed && (
                      <div className="flex items-center gap-2">
                        <TimePicker
                          value={day.startTime}
                          onChange={(t) => setHours((prev) => prev.map((d, i) => (i === idx ? { ...d, startTime: t } : d)))}
                          className="w-28"
                        />
                        <span className="text-caption">até</span>
                        <TimePicker
                          value={day.endTime}
                          onChange={(t) => setHours((prev) => prev.map((d, i) => (i === idx ? { ...d, endTime: t } : d)))}
                          className="w-28"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full" loading={submitting} onClick={handleSaveHours}>
                Continuar
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-heading text-[1.2rem]">Cadastre seu primeiro serviço</h2>
                <p className="text-caption mt-1">Você pode adicionar mais serviços depois. Se preferir, pule esta etapa.</p>
              </div>
              <Input label="Nome do serviço" value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Preço (R$)" inputMode="decimal" value={servicePrice} onChange={(e) => setServicePrice(e.target.value)} />
                <Input label="Duração (min)" type="number" value={serviceDuration} onChange={(e) => setServiceDuration(e.target.value)} />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => handleCreateService(true)} disabled={submitting}>
                  Pular
                </Button>
                <Button className="flex-1" loading={submitting} onClick={() => handleCreateService(false)}>
                  Continuar
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
                <Check className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-heading text-[1.2rem]">Tudo pronto!</h2>
                <p className="text-body mt-2">Sua agenda está configurada. Vamos ao painel?</p>
              </div>
              <Button className="w-full" onClick={() => router.push("/app")}>
                Ir para o painel
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
