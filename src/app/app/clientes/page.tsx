"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { UserPlus, Users, Search } from "lucide-react";
import { customersApi } from "@/lib/api/customers";
import { Customer } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/Table";
import { EmptyState, ErrorState, LoadingState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";

export default function CustomersPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  async function load(searchTerm = search) {
    setLoading(true);
    setError(null);
    try {
      const res = await customersApi.list({ search: searchTerm, limit: 50 });
      setCustomers(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar os clientes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => load(search), 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-heading">Clientes</h2>
        <Button onClick={() => setCreateOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Novo cliente
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Buscar por nome ou telefone" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : error ? (
        <ErrorState description={error} onRetry={() => load()} />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum cliente encontrado"
          description="Cadastre seu primeiro cliente para começar a agendar."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              Novo cliente
            </Button>
          }
        />
      ) : (
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Nome</TableHeaderCell>
              <TableHeaderCell className="hidden sm:table-cell">Telefone</TableHeaderCell>
              <TableHeaderCell className="hidden md:table-cell">E-mail</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c.id} clickable onClick={() => router.push(`/app/clientes/${c.id}`)}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={c.name} size="sm" />
                    <span className="font-medium">{c.name}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{c.phone}</TableCell>
                <TableCell className="hidden md:table-cell">{c.email ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <CreateCustomerDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={() => {
          toast({ variant: "success", title: "Cliente cadastrado" });
          load();
        }}
      />
    </div>
  );
}

function CreateCustomerDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName("");
      setPhone("");
      setEmail("");
      setNotes("");
    }
  }, [open]);

  async function handleSubmit() {
    if (!name.trim() || !phone.trim()) {
      toast({ variant: "warning", title: "Informe nome e telefone" });
      return;
    }
    setSubmitting(true);
    try {
      await customersApi.create({ name, phone, email: email || undefined, notes: notes || undefined });
      onCreated();
      onOpenChange(false);
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível cadastrar" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Novo cliente">
        <div className="space-y-3">
          <Input label="Nome" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Telefone" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="E-mail (opcional)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} loading={submitting}>
              Cadastrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
