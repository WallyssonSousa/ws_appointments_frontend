"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { establishmentsApi } from "@/lib/api/establishments";
import { ApiError } from "@/lib/api/client";
import { PLAN_CATALOG, PLAN_ORDER } from "@/lib/plan";
import { PlanType } from "@/types/api";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";
import { useToast } from "@/components/ui/toast";
import { cn, formatCurrency } from "@/lib/utils";

const FEATURE_LABELS: Record<string, string> = {
  CORE_AGENDA: "Agenda, clientes e serviços",
  BASIC_HISTORY: "Histórico básico de clientes",
  FULL_HISTORY: "Histórico completo de clientes",
  BASIC_BOOKING_PAGE: "Página pública de agendamento",
  CUSTOM_BOOKING_PAGE: "Personalização da página pública",
  FINANCIAL: "Controle financeiro",
  ASSISTANT: "Assistente virtual de agendamento",
};

export default function PlanPage() {
  const { establishment, refreshEstablishment } = useAuth();
  const { toast } = useToast();
  const [target, setTarget] = useState<PlanType | null>(null);

  const currentPlan = establishment?.plan ?? "free";
  const currentIndex = PLAN_ORDER.indexOf(currentPlan);

  async function confirmChange() {
    if (!target) return;
    try {
      await establishmentsApi.changePlan(target);
      await refreshEstablishment();
      toast({ variant: "success", title: "Plano atualizado com sucesso" });
    } catch (err) {
      toast({ variant: "error", title: err instanceof ApiError ? err.message : "Não foi possível alterar o plano" });
    } finally {
      setTarget(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-heading">Seu plano</h2>
        <p className="text-caption mt-1">Escolha o plano ideal para o momento do seu negócio. Você pode alterar quando quiser.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLAN_ORDER.map((planId, idx) => {
          const plan = PLAN_CATALOG[planId];
          const isCurrent = planId === currentPlan;
          const isDowngrade = idx < currentIndex;
          return (
            <Card key={planId} className={cn("flex flex-col", isCurrent && "border-primary ring-1 ring-primary/30")}>
              <CardContent className="flex flex-1 flex-col py-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-heading text-[1.1rem]">{plan.name}</h3>
                  {isCurrent && <Badge>Atual</Badge>}
                </div>
                <p className="text-heading mt-2 text-[1.6rem]">
                  {plan.priceInCents === 0 ? "Grátis" : formatCurrency(plan.priceInCents / 100)}
                  {plan.priceInCents > 0 && <span className="text-caption font-normal">/mês</span>}
                </p>
                <p className="text-caption mt-2">{plan.description}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                      {FEATURE_LABELS[f] ?? f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-5"
                  variant={isCurrent ? "outline" : "primary"}
                  disabled={isCurrent}
                  onClick={() => setTarget(planId)}
                >
                  {isCurrent ? "Plano atual" : isDowngrade ? "Fazer downgrade" : "Fazer upgrade"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <ConfirmationDialog
        open={Boolean(target)}
        onOpenChange={(v) => !v && setTarget(null)}
        title={`Alterar para o plano ${target ? PLAN_CATALOG[target].name : ""}`}
        description="A alteração é aplicada imediatamente. A cobrança será ajustada conforme o novo plano escolhido."
        confirmLabel="Confirmar alteração"
        onConfirm={confirmChange}
      />
    </div>
  );
}
