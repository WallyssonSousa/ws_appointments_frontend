"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { Select } from "@/components/ui/Select";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { servicesApi } from "@/lib/api/services";
import { customersApi } from "@/lib/api/customers";
import { availabilityApi } from "@/lib/api/availability";
import { appointmentsApi } from "@/lib/api/appointments";
import { ApiError } from "@/lib/api/client";
import { Customer, Service } from "@/types/api";
import { cn, formatCurrency } from "@/lib/utils";

export function NewAppointmentDialog({
  open,
  onOpenChange,
  date,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  onCreated: () => void;
}) {
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [slots, setSlots] = useState<{ startTime: string; startAt: string }[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [customerMode, setCustomerMode] = useState<"existing" | "new">("existing");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerResults, setCustomerResults] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");

  useEffect(() => {
    if (!open) return;
    servicesApi.list({ active: true, limit: 100 }).then((res) => setServices(res.items));
    setServiceId("");
    setSelectedSlot(null);
    setSlots([]);
    setNotes("");
    setCustomerId("");
    setCustomerSearch("");
    setCustomerResults([]);
    setNewName("");
    setNewPhone("");
    setNewEmail("");
    setCustomerMode("existing");
  }, [open]);

  useEffect(() => {
    if (!serviceId) {
      setSlots([]);
      return;
    }
    setSlotsLoading(true);
    setSelectedSlot(null);
    availabilityApi
      .get(serviceId, date)
      .then((res) => setSlots(res.closed ? [] : res.slots))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [serviceId, date]);

  useEffect(() => {
    if (!customerSearch.trim()) {
      setCustomerResults([]);
      return;
    }
    const handle = setTimeout(() => {
      customersApi.list({ search: customerSearch, limit: 8 }).then((res) => setCustomerResults(res.items));
    }, 300);
    return () => clearTimeout(handle);
  }, [customerSearch]);

  const serviceOptions = useMemo(() => services.map((s) => ({ value: s.id, label: `${s.name} — ${formatCurrency(s.price)}` })), [services]);
  const selectedService = services.find((s) => s.id === serviceId);

  async function handleSubmit() {
    if (!serviceId || !selectedSlot) {
      toast({ variant: "warning", title: "Selecione um serviço e um horário" });
      return;
    }
    if (customerMode === "existing" && !customerId) {
      toast({ variant: "warning", title: "Selecione um cliente" });
      return;
    }
    if (customerMode === "new" && (!newName.trim() || !newPhone.trim())) {
      toast({ variant: "warning", title: "Informe nome e telefone do novo cliente" });
      return;
    }

    setSubmitting(true);
    try {
      await appointmentsApi.create({
        serviceId,
        date,
        startTime: selectedSlot,
        notes: notes || undefined,
        ...(customerMode === "existing"
          ? { customerId }
          : { customerName: newName, customerPhone: newPhone, customerEmail: newEmail || undefined }),
      });
      toast({ variant: "success", title: "Agendamento criado com sucesso" });
      onCreated();
      onOpenChange(false);
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível criar o agendamento" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Novo agendamento" description="Escolha o serviço, o horário e o cliente.">
        <div className="space-y-5">
          <Select label="Serviço" placeholder="Selecione o serviço" value={serviceId} onValueChange={setServiceId} options={serviceOptions} />

          {selectedService && (
            <div>
              <label className="text-label mb-1.5 block">Horário disponível</label>
              {slotsLoading ? (
                <LoadingState label="Buscando horários..." className="py-6" />
              ) : slots.length === 0 ? (
                <p className="text-caption rounded-md border border-dashed border-border px-3 py-4 text-center">
                  Nenhum horário disponível nessa data.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {slots.map((slot) => (
                    <button
                      key={slot.startTime}
                      type="button"
                      onClick={() => setSelectedSlot(slot.startTime)}
                      className={cn(
                        "cursor-pointer rounded-md border px-2 py-1.5 text-sm font-medium transition-colors focus-ring",
                        selectedSlot === slot.startTime
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted"
                      )}
                    >
                      {slot.startTime}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="text-label mb-1.5 block">Cliente</label>
            <Tabs value={customerMode} onValueChange={(v) => setCustomerMode(v as "existing" | "new")}>
              <TabsList className="mb-3 w-full">
                <TabsTrigger value="existing" className="flex-1">
                  Cliente existente
                </TabsTrigger>
                <TabsTrigger value="new" className="flex-1">
                  Novo cliente
                </TabsTrigger>
              </TabsList>
              <TabsContent value="existing" className="mt-0 space-y-2">
                <Input placeholder="Buscar por nome ou telefone" value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} />
                {customerResults.length > 0 && (
                  <div className="max-h-40 overflow-y-auto rounded-md border border-border">
                    {customerResults.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCustomerId(c.id);
                          setCustomerSearch(c.name);
                          setCustomerResults([]);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted",
                          customerId === c.id && "bg-primary/10"
                        )}
                      >
                        <span>{c.name}</span>
                        <span className="text-caption">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
                {customerId && <p className="text-caption text-success">Cliente selecionado ✓</p>}
              </TabsContent>
              <TabsContent value="new" className="mt-0 space-y-3">
                <Input label="Nome" required value={newName} onChange={(e) => setNewName(e.target.value)} />
                <Input label="Telefone" required value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
                <Input label="E-mail (opcional)" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
              </TabsContent>
            </Tabs>
          </div>

          <Textarea label="Observações (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} loading={submitting}>
              Confirmar agendamento
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
