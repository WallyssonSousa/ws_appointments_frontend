"use client";

import { useEffect, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, CalendarX2 } from "lucide-react";
import { appointmentsApi } from "@/lib/api/appointments";
import { Appointment } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { DatePicker } from "@/components/ui/DatePicker";
import { NewAppointmentDialog } from "@/components/agenda/NewAppointmentDialog";
import { useToast } from "@/components/ui/toast";
import { addDaysISO, formatDateLong, todayISO } from "@/lib/utils";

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

function toDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export default function AgendaPage() {
  const { toast } = useToast();
  const [date, setDate] = useState(todayISO());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await appointmentsApi.list({ from: date, to: date, limit: 100 });
      setAppointments(res.items.sort((a, b) => a.startAt.localeCompare(b.startAt)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar a agenda.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  async function runAction(id: string, action: () => Promise<unknown>, successMessage: string) {
    setActingId(id);
    try {
      await action();
      toast({ variant: "success", title: successMessage });
      await load();
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Ação não pôde ser concluída" });
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDate(addDaysISO(date, -1))}
            className="cursor-pointer rounded-md p-2 text-secondary hover:bg-muted focus-ring"
            aria-label="Dia anterior"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>
          <div className="min-w-[13rem]">
            <DatePicker value={toDate(date)} onChange={(d) => setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)} />
          </div>
          <button
            type="button"
            onClick={() => setDate(addDaysISO(date, 1))}
            className="cursor-pointer rounded-md p-2 text-secondary hover:bg-muted focus-ring"
            aria-label="Próximo dia"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>
          {date !== todayISO() && (
            <Button variant="ghost" size="sm" onClick={() => setDate(todayISO())}>
              Hoje
            </Button>
          )}
        </div>
        <Button onClick={() => setNewOpen(true)}>
          <CalendarPlus className="h-4 w-4" />
          Novo agendamento
        </Button>
      </div>

      <p className="text-subtitle capitalize">{formatDateLong(date)}</p>

      {loading ? (
        <LoadingState label="Carregando agenda..." />
      ) : error ? (
        <ErrorState description={error} onRetry={load} />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="Nenhum agendamento nesse dia"
          description="Crie um novo agendamento ou compartilhe sua página pública com os clientes."
          action={
            <Button size="sm" onClick={() => setNewOpen(true)}>
              Novo agendamento
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {appointments.map((apt) => (
            <li key={apt.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="text-center">
                  <p className="text-sm font-semibold tabular-nums">{timeOf(apt.startAt)}</p>
                  <p className="text-caption">{timeOf(apt.endAt)}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-body font-medium truncate">{apt.customer?.name ?? "Cliente"}</p>
                  <p className="text-caption truncate">
                    {apt.service?.name ?? "Serviço"}
                    {apt.source === "public_booking" && " · agendado online"}
                    {apt.source === "assistant" && " · via assistente"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={STATUS_VARIANT[apt.status]}>{STATUS_LABEL[apt.status]}</Badge>
                {apt.status === "scheduled" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actingId === apt.id}
                      onClick={() => runAction(apt.id, () => appointmentsApi.confirm(apt.id), "Agendamento confirmado")}
                    >
                      Confirmar
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setCancelTarget(apt)}>
                      Cancelar
                    </Button>
                  </>
                )}
                {apt.status === "confirmed" && (
                  <>
                    <Button
                      size="sm"
                      loading={actingId === apt.id}
                      onClick={() => runAction(apt.id, () => appointmentsApi.complete(apt.id), "Atendimento concluído")}
                    >
                      Concluir
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actingId === apt.id}
                      onClick={() => runAction(apt.id, () => appointmentsApi.noShow(apt.id), "Marcado como não compareceu")}
                    >
                      Não compareceu
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setCancelTarget(apt)}>
                      Cancelar
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <NewAppointmentDialog open={newOpen} onOpenChange={setNewOpen} date={date} onCreated={load} />

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(v) => !v && setCancelTarget(null)}
        title="Cancelar agendamento"
        description={`Deseja cancelar o agendamento de ${cancelTarget?.customer?.name ?? "cliente"}?`}
        confirmLabel="Cancelar agendamento"
        destructive
        onConfirm={async () => {
          if (!cancelTarget) return;
          await runAction(cancelTarget.id, () => appointmentsApi.cancel(cancelTarget.id), "Agendamento cancelado");
        }}
      />
    </div>
  );
}
