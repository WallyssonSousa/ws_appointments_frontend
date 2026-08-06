"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trash2, Pencil, Phone, Mail, CalendarClock, Wallet, ListChecks } from "lucide-react";
import { customersApi } from "@/lib/api/customers";
import { CustomerHistory } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { Input, Textarea } from "@/components/ui/Input";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { ErrorState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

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

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [history, setHistory] = useState<CustomerHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await customersApi.history(id);
      setHistory(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar o cliente.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !history) {
    return <ErrorState description={error ?? "Cliente não encontrado."} onRetry={load} />;
  }

  const { customer, summary, appointments } = history;

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => router.push("/app/clientes")}
        className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para clientes
      </button>

      <Card>
        <CardContent className="flex flex-wrap items-start justify-between gap-4 py-5">
          <div className="flex items-center gap-4">
            <Avatar name={customer.name} size="lg" />
            <div>
              <h2 className="text-heading text-[1.3rem]">{customer.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption">
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {customer.phone}
                </span>
                {customer.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> {customer.email}
                  </span>
                )}
              </div>
              {customer.notes && <p className="text-body mt-2 max-w-md">{customer.notes}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" />
              Editar
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryStat icon={ListChecks} label="Agendamentos" value={String(summary.totalAppointments)} />
        <SummaryStat icon={Wallet} label="Total gasto" value={formatCurrency(summary.totalSpent)} />
        <SummaryStat
          icon={CalendarClock}
          label="Último atendimento"
          value={summary.lastAppointmentAt ? new Date(summary.lastAppointmentAt).toLocaleDateString("pt-BR") : "—"}
        />
        <SummaryStat icon={ListChecks} label="Serviços usados" value={summary.servicesUsed.length ? summary.servicesUsed.join(", ") : "—"} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de agendamentos</CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-0">
          {appointments.length === 0 ? (
            <p className="text-caption px-5 py-6">Nenhum agendamento registrado ainda.</p>
          ) : (
            <ul className="divide-y divide-border">
              {appointments.map((apt) => (
                <li key={apt.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <p className="text-body font-medium">{apt.serviceName ?? "Serviço"}</p>
                    <p className="text-caption">{new Date(apt.startAt).toLocaleString("pt-BR")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {apt.amount && <span className="text-caption">{formatCurrency(apt.amount)}</span>}
                    <Badge variant={STATUS_VARIANT[apt.status]}>{STATUS_LABEL[apt.status]}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <EditCustomerDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        customer={customer}
        onSaved={() => {
          toast({ variant: "success", title: "Cliente atualizado" });
          load();
        }}
      />

      <ConfirmationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir cliente"
        description={`Tem certeza que deseja excluir ${customer.name}? Essa ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        destructive
        onConfirm={async () => {
          try {
            await customersApi.remove(customer.id);
            toast({ variant: "success", title: "Cliente excluído" });
            router.push("/app/clientes");
          } catch (err) {
            toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível excluir" });
          }
        }}
      />
    </div>
  );
}

function SummaryStat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="text-caption truncate">{label}</p>
          <p className="text-body font-semibold truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function EditCustomerDialog({
  open,
  onOpenChange,
  customer,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  customer: CustomerHistory["customer"];
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [email, setEmail] = useState(customer.email ?? "");
  const [notes, setNotes] = useState(customer.notes ?? "");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(customer.name);
      setPhone(customer.phone);
      setEmail(customer.email ?? "");
      setNotes(customer.notes ?? "");
    }
  }, [open, customer]);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await customersApi.update(customer.id, { name, phone, email: email || undefined, notes: notes || undefined });
      onSaved();
      onOpenChange(false);
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível salvar" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Editar cliente">
        <div className="space-y-3">
          <Input label="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Telefone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Textarea label="Observações" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} loading={submitting}>
              Salvar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
