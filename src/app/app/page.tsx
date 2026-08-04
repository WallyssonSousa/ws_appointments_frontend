"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarPlus, Users, TrendingUp, XCircle, UserX } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { dashboardApi } from "@/lib/api/dashboard";
import { appointmentsApi } from "@/lib/api/appointments";
import { DashboardOverview } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { cn, formatCurrency, formatDateLong, todayISO } from "@/lib/utils";
import { planHasFeature } from "@/lib/plan";

const STATUS_LABEL: Record<string, string> = {
  scheduled: "Agendado",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
  no_show: "Não compareceu",
};

const STATUS_VARIANT: Record<string, "default" | "success" | "warning" | "destructive" | "muted"> = {
  scheduled: "default",
  confirmed: "success",
  completed: "muted",
  cancelled: "destructive",
  no_show: "warning",
};

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export default function DashboardPage() {
  const { establishment } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const overview = await dashboardApi.overview();
      setData(overview);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar o painel.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleConfirm(id: string) {
    setActingId(id);
    try {
      await appointmentsApi.confirm(id);
      toast({ variant: "success", title: "Agendamento confirmado" });
      await load();
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível confirmar" });
    } finally {
      setActingId(null);
    }
  }

  async function handleComplete(id: string) {
    setActingId(id);
    try {
      await appointmentsApi.complete(id);
      toast({ variant: "success", title: "Atendimento concluído" });
      await load();
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível concluir" });
    } finally {
      setActingId(null);
    }
  }

  if (loading && !data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (error && !data) {
    return <ErrorState description={error} onRetry={load} />;
  }

  if (!data) return null;

  const hasFinancial = planHasFeature(establishment, "FINANCIAL");
  const todayAppointments = data.today.appointments;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-heading capitalize">{formatDateLong(todayISO())}</h2>
          <p className="text-caption mt-0.5">
            {todayAppointments.length === 0
              ? "Nenhum atendimento agendado para hoje."
              : `${todayAppointments.length} atendimento${todayAppointments.length > 1 ? "s" : ""} hoje`}
          </p>
        </div>
        <Link href="/app/agenda">
          <Button>
            <CalendarPlus className="h-4 w-4" />
            Novo agendamento
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Users} label="Clientes" value={String(data.totalCustomers)} />
        <StatCard
          icon={TrendingUp}
          label="Recebido no mês"
          value={hasFinancial && data.financial ? formatCurrency(data.financial.totalReceived) : "—"}
          muted={!hasFinancial}
        />
        <StatCard icon={XCircle} label="Cancelamentos" value={String(data.cancellationsThisMonth)} />
        <StatCard icon={UserX} label="Não compareceu" value={String(data.noShowsThisMonth)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hoje</CardTitle>
          <Link href="/app/agenda" className="text-caption font-medium text-primary hover:underline">
            Ver agenda completa
          </Link>
        </CardHeader>
        <CardContent className="px-0 py-0">
          {todayAppointments.length === 0 ? (
            <div className="px-5 py-6">
              <EmptyState
                icon={CalendarPlus}
                title="Nenhum horário marcado para hoje"
                description="Que tal aproveitar para divulgar sua página de agendamento?"
                action={
                  establishment && (
                    <Link href={`/agendar/${establishment.slug}`} target="_blank">
                      <Button variant="outline" size="sm">
                        Ver página pública
                      </Button>
                    </Link>
                  )
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {todayAppointments.map((apt) => (
                <li key={apt.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 shrink-0 text-sm font-semibold tabular-nums">{timeOf(apt.startAt)}</div>
                    <div className="min-w-0">
                      <p className="text-body font-medium truncate">{apt.customerName ?? "Cliente"}</p>
                      <p className="text-caption truncate">{apt.serviceName ?? "Serviço"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={STATUS_VARIANT[apt.status]}>{STATUS_LABEL[apt.status]}</Badge>
                    {apt.status === "scheduled" && (
                      <Button size="sm" variant="outline" loading={actingId === apt.id} onClick={() => handleConfirm(apt.id)}>
                        Confirmar
                      </Button>
                    )}
                    {apt.status === "confirmed" && (
                      <Button size="sm" loading={actingId === apt.id} onClick={() => handleComplete(apt.id)}>
                        Concluir
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {data.topServices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Serviços mais procurados</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {data.topServices.slice(0, 3).map((svc) => (
              <div key={svc.name} className="rounded-md border border-border px-4 py-3">
                <p className="text-body font-medium truncate">{svc.name}</p>
                <p className="text-caption">{svc.count} agendamentos</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  muted,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  muted?: boolean;
}) {
  return (
    <Card className={cn(muted && "opacity-60")}>
      <CardContent className="flex items-center gap-3 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="text-caption truncate">{label}</p>
          <p className="text-heading text-[1.1rem] truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
