"use client";

import { useEffect, useState } from "react";
import { Copy, ExternalLink, Check } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { establishmentsApi } from "@/lib/api/establishments";
import { businessHoursApi } from "@/lib/api/businessHours";
import { BusinessHour } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { TimePicker } from "@/components/ui/TimePicker";
import { LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { planHasFeature } from "@/lib/plan";

const WEEKDAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export default function EstablishmentPage() {
  const { establishment, refreshEstablishment } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#6E1F2B");
  const [secondaryColor, setSecondaryColor] = useState("#6B5B4D");
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingIdentity, setSavingIdentity] = useState(false);

  const [hours, setHours] = useState<BusinessHour[] | null>(null);
  const [savingHours, setSavingHours] = useState(false);

  useEffect(() => {
    if (establishment) {
      setName(establishment.name);
      setDescription(establishment.description ?? "");
      setPhone(establishment.phone ?? "");
      setEmail(establishment.email ?? "");
      setAddress(establishment.address ?? "");
      setCity(establishment.city ?? "");
      setState(establishment.state ?? "");
      setZipCode(establishment.zipCode ?? "");
      setPrimaryColor(establishment.primaryColor ?? "#6E1F2B");
      setSecondaryColor(establishment.secondaryColor ?? "#6B5B4D");
    }
  }, [establishment]);

  useEffect(() => {
    businessHoursApi
      .getWeek()
      .then((days) => {
        const byWeekday = new Map(days.map((d) => [d.weekday, d]));
        const full: BusinessHour[] = Array.from({ length: 7 }, (_, weekday) => {
          const existing = byWeekday.get(weekday);
          return (
            existing ?? {
              id: `new-${weekday}`,
              establishmentId: establishment?.id ?? "",
              weekday,
              isClosed: weekday === 0,
              startTime: "09:00",
              endTime: "18:00",
              breakStart: null,
              breakEnd: null,
            }
          );
        });
        setHours(full);
      })
      .catch(() => setHours(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!establishment) return <LoadingState label="Carregando estabelecimento..." />;

  const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/agendar/${establishment.slug}`;
  const hasCustomBooking = planHasFeature(establishment, "CUSTOM_BOOKING_PAGE");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ variant: "error", title: "Não foi possível copiar o link" });
    }
  }

  async function saveInfo() {
    setSavingInfo(true);
    try {
      await establishmentsApi.update({ name, description, phone, email, address, city, state, zipCode });
      await refreshEstablishment();
      toast({ variant: "success", title: "Informações salvas" });
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível salvar" });
    } finally {
      setSavingInfo(false);
    }
  }

  async function saveIdentity() {
    setSavingIdentity(true);
    try {
      await establishmentsApi.update({ primaryColor, secondaryColor });
      await refreshEstablishment();
      toast({ variant: "success", title: "Identidade visual atualizada" });
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível salvar" });
    } finally {
      setSavingIdentity(false);
    }
  }

  async function saveHours() {
    if (!hours) return;
    setSavingHours(true);
    try {
      await businessHoursApi.updateWeek(
        hours.map((h) => ({
          weekday: h.weekday,
          isClosed: h.isClosed,
          startTime: h.isClosed ? null : h.startTime,
          endTime: h.isClosed ? null : h.endTime,
          breakStart: h.breakStart,
          breakEnd: h.breakEnd,
        }))
      );
      toast({ variant: "success", title: "Horários de funcionamento atualizados" });
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível salvar" });
    } finally {
      setSavingHours(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-heading">Estabelecimento</h2>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="min-w-0">
            <p className="text-label mb-1">Sua página pública</p>
            <p className="text-body font-medium truncate">{publicUrl}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copiado" : "Copiar link"}
            </Button>
            <a href={publicUrl} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                Abrir
              </Button>
            </a>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Informações</TabsTrigger>
          <TabsTrigger value="hours">Horários</TabsTrigger>
          <TabsTrigger value="identity">Identidade visual</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>Informações do estabelecimento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input label="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
              <Textarea label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <Input label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Input label="Endereço" value={address} onChange={(e) => setAddress(e.target.value)} />
              <div className="grid gap-3 sm:grid-cols-3">
                <Input label="Cidade" value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label="Estado" value={state} onChange={(e) => setState(e.target.value)} />
                <Input label="CEP" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
              </div>
              <div className="flex justify-end pt-1">
                <Button onClick={saveInfo} loading={savingInfo}>
                  Salvar informações
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hours">
          <Card>
            <CardHeader>
              <CardTitle>Horários de funcionamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!hours ? (
                <LoadingState label="Carregando horários..." />
              ) : (
                <>
                  {hours.map((day, idx) => (
                    <div key={day.weekday} className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-0">
                      <div className="flex w-32 items-center gap-2">
                        <Switch
                          checked={!day.isClosed}
                          onCheckedChange={(checked) =>
                            setHours((prev) => prev!.map((d, i) => (i === idx ? { ...d, isClosed: !checked } : d)))
                          }
                        />
                        <span className="text-body font-medium">{WEEKDAY_NAMES[day.weekday]}</span>
                      </div>
                      {!day.isClosed && (
                        <div className="flex items-center gap-2">
                          <TimePicker
                            value={day.startTime}
                            onChange={(t) => setHours((prev) => prev!.map((d, i) => (i === idx ? { ...d, startTime: t } : d)))}
                            className="w-32"
                          />
                          <span className="text-caption">até</span>
                          <TimePicker
                            value={day.endTime}
                            onChange={(t) => setHours((prev) => prev!.map((d, i) => (i === idx ? { ...d, endTime: t } : d)))}
                            className="w-32"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="flex justify-end pt-1">
                    <Button onClick={saveHours} loading={savingHours}>
                      Salvar horários
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="identity">
          <Card>
            <CardHeader>
              <CardTitle>Identidade visual</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!hasCustomBooking && (
                <p className="text-caption rounded-md bg-warning/10 px-3 py-2 text-warning">
                  A personalização de cores da página pública está disponível a partir do plano Profissional.
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-label mb-1.5 block">Cor primária</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      disabled={!hasCustomBooking}
                      className="h-10 w-14 cursor-pointer rounded-md border border-border-strong disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} disabled={!hasCustomBooking} />
                  </div>
                </div>
                <div>
                  <label className="text-label mb-1.5 block">Cor secundária</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      disabled={!hasCustomBooking}
                      className="h-10 w-14 cursor-pointer rounded-md border border-border-strong disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} disabled={!hasCustomBooking} />
                  </div>
                </div>
              </div>

              <div>
                <p className="text-label mb-2">Pré-visualização</p>
                <div
                  className="rounded-lg border border-border p-5"
                  style={{ background: `linear-gradient(135deg, ${primaryColor}12, transparent)` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: primaryColor }}>
                      {name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-body font-semibold">{name || "Nome do estabelecimento"}</p>
                      <p className="text-caption">{description || "Descrição do seu negócio"}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mt-4 cursor-pointer rounded-md px-4 py-2 text-sm font-medium text-white"
                    style={{ background: primaryColor }}
                  >
                    Agendar horário
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button onClick={saveIdentity} loading={savingIdentity} disabled={!hasCustomBooking}>
                  Salvar identidade visual
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
