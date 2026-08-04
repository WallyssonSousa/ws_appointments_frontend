"use client";

import { useEffect, useState } from "react";
import { Scissors, Plus, Pencil, Trash2, Clock } from "lucide-react";
import { servicesApi } from "@/lib/api/services";
import { Service } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

export default function ServicesPage() {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await servicesApi.list({ limit: 100 });
      setServices(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar os serviços.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(service: Service) {
    try {
      await servicesApi.update(service.id, { active: !service.active });
      setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, active: !s.active } : s)));
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível atualizar" });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-heading">Serviços</h2>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Novo serviço
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : error ? (
        <ErrorState description={error} onRetry={load} />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="Nenhum serviço cadastrado"
          description="Cadastre os serviços que você oferece para começar a receber agendamentos."
          action={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              Novo serviço
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div key={service.id} className={`rounded-lg border border-border bg-surface p-4 ${!service.active ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-body font-semibold truncate">{service.name}</p>
                  {service.description && <p className="text-caption mt-0.5 line-clamp-2">{service.description}</p>}
                </div>
                <Switch checked={service.active} onCheckedChange={() => toggleActive(service)} />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Badge>{formatCurrency(service.price)}</Badge>
                <span className="text-caption flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {service.durationMinutes} min
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(service);
                    setFormOpen(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(service)}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ServiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        service={editing}
        onSaved={() => {
          toast({ variant: "success", title: editing ? "Serviço atualizado" : "Serviço criado" });
          load();
        }}
      />

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
        title="Excluir serviço"
        description={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
        confirmLabel="Excluir"
        destructive
        onConfirm={async () => {
          if (!deleteTarget) return;
          try {
            await servicesApi.remove(deleteTarget.id);
            toast({ variant: "success", title: "Serviço excluído" });
            load();
          } catch (err) {
            toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível excluir" });
          }
        }}
      />
    </div>
  );
}

function ServiceFormDialog({
  open,
  onOpenChange,
  service,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  service: Service | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("30");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(service?.name ?? "");
      setDescription(service?.description ?? "");
      setPrice(service ? String(service.price) : "");
      setDuration(service ? String(service.durationMinutes) : "30");
    }
  }, [open, service]);

  async function handleSubmit() {
    const priceNumber = Number(price.replace(",", "."));
    const durationNumber = Number(duration);
    if (!name.trim() || !priceNumber || !durationNumber) {
      toast({ variant: "warning", title: "Preencha nome, preço e duração" });
      return;
    }
    setSubmitting(true);
    try {
      const payload = { name, description: description || undefined, price: priceNumber, durationMinutes: durationNumber };
      if (service) {
        await servicesApi.update(service.id, payload);
      } else {
        await servicesApi.create(payload);
      }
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
      <DialogContent title={service ? "Editar serviço" : "Novo serviço"}>
        <div className="space-y-3">
          <Input label="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
          <Textarea label="Descrição (opcional)" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Preço (R$)" required inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
            <Input label="Duração (min)" required type="number" min={5} step={5} value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>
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
