"use client";

import { useEffect, useState } from "react";
import { Wallet, TrendingUp, Clock, XCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { financialApi } from "@/lib/api/financial";
import { FinanceRecord, FinanceSummary, PaymentMethod } from "@/types/api";
import { ApiError } from "@/lib/api/client";
import { planHasFeature } from "@/lib/plan";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/Table";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, todayISO } from "@/lib/utils";

const STATUS_LABEL: Record<string, string> = { pending: "Pendente", paid: "Pago", cancelled: "Cancelado" };
const STATUS_VARIANT: Record<string, "warning" | "success" | "destructive"> = {
  pending: "warning",
  paid: "success",
  cancelled: "destructive",
};
const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: "Dinheiro",
  pix: "Pix",
  debit: "Débito",
  credit: "Crédito",
  other: "Outro",
};

function monthRange() {
  const now = new Date();
  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  return { from, to: todayISO() };
}

export default function FinancialPage() {
  const { establishment } = useAuth();
  const { toast } = useToast();
  const hasFinancial = planHasFeature(establishment, "FINANCIAL");

  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const { from, to } = monthRange();
      const [summaryRes, recordsRes] = await Promise.all([
        financialApi.summary(from, to),
        financialApi.list({ from, to, limit: 50 }),
      ]);
      setSummary(summaryRes);
      setRecords(recordsRes.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar o financeiro.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (hasFinancial) load();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasFinancial]);

  async function markPaid(record: FinanceRecord, paymentMethod: PaymentMethod) {
    setUpdatingId(record.id);
    try {
      await financialApi.update(record.id, { status: "paid", paymentMethod, paidAt: new Date().toISOString() });
      toast({ variant: "success", title: "Registro marcado como pago" });
      await load();
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível atualizar" });
    } finally {
      setUpdatingId(null);
    }
  }

  if (!hasFinancial) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Financeiro disponível no plano Profissional"
        description="Faça upgrade do seu plano para acompanhar recebimentos, pendências e ticket médio."
        action={
          <a href="/app/plano">
            <Button size="sm">Ver planos</Button>
          </a>
        }
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !summary) {
    return <ErrorState description={error ?? undefined} onRetry={load} />;
  }

  const total = summary.totalReceived + summary.totalPending + summary.totalCancelled || 1;

  return (
    <div className="space-y-5">
      <h2 className="text-heading">Financeiro</h2>
      <p className="text-caption">Resumo do mês atual</p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={TrendingUp} label="Recebido" value={formatCurrency(summary.totalReceived)} />
        <StatCard icon={Clock} label="A receber" value={formatCurrency(summary.totalPending)} />
        <StatCard icon={XCircle} label="Cancelado" value={formatCurrency(summary.totalCancelled)} />
        <StatCard icon={Wallet} label="Ticket médio" value={formatCurrency(summary.averageTicket)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Distribuição</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-3 overflow-hidden rounded-full bg-muted">
            <div className="bg-success" style={{ width: `${(summary.totalReceived / total) * 100}%` }} />
            <div className="bg-warning" style={{ width: `${(summary.totalPending / total) * 100}%` }} />
            <div className="bg-destructive" style={{ width: `${(summary.totalCancelled / total) * 100}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-caption">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" /> Recebido
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-warning" /> A receber
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-destructive" /> Cancelado
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lançamentos do mês</CardTitle>
        </CardHeader>
        <CardContent className="px-0 py-0">
          {records.length === 0 ? (
            <p className="text-caption px-5 py-6">Nenhum lançamento neste período.</p>
          ) : (
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Valor</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell className="hidden sm:table-cell">Forma de pagamento</TableHeaderCell>
                  <TableHeaderCell className="hidden md:table-cell">Data</TableHeaderCell>
                  <TableHeaderCell></TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{formatCurrency(r.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[r.status]}>{STATUS_LABEL[r.status]}</Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{r.paymentMethod ? PAYMENT_LABEL[r.paymentMethod] : "—"}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {r.paidAt ? new Date(r.paidAt).toLocaleDateString("pt-BR") : new Date(r.createdAt).toLocaleDateString("pt-BR")}
                    </TableCell>
                    <TableCell>
                      {r.status === "pending" && (
                        <Select
                          placeholder="Marcar pago"
                          options={[
                            { value: "cash", label: "Dinheiro" },
                            { value: "pix", label: "Pix" },
                            { value: "debit", label: "Débito" },
                            { value: "credit", label: "Crédito" },
                            { value: "other", label: "Outro" },
                          ]}
                          value={updatingId === r.id ? undefined : undefined}
                          onValueChange={(v) => markPaid(r, v as PaymentMethod)}
                          className="h-8 min-w-[9rem] text-xs"
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="text-caption truncate">{label}</p>
          <p className="text-heading text-[1.05rem] truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
