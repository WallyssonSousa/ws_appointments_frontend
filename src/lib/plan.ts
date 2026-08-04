import { Establishment, Feature, PlanDefinition, PlanType } from "@/types/api";

export const PLAN_CATALOG: Record<PlanType, PlanDefinition> = {
  free: {
    id: "free",
    name: "Teste / Demonstração",
    priceInCents: 0,
    description: "Plano de demonstração com recursos básicos, sem custo.",
    features: ["CORE_AGENDA", "BASIC_HISTORY", "BASIC_BOOKING_PAGE"],
  },
  essential: {
    id: "essential",
    name: "Essencial",
    priceInCents: 1500,
    description: "Agenda, clientes, serviços, horários, agendamentos, histórico básico e página pública básica.",
    features: ["CORE_AGENDA", "BASIC_HISTORY", "BASIC_BOOKING_PAGE"],
  },
  professional: {
    id: "professional",
    name: "Profissional",
    priceInCents: 2500,
    description: "Tudo do Essencial + personalização da página pública, histórico completo e financeiro básico.",
    features: ["CORE_AGENDA", "FULL_HISTORY", "BASIC_BOOKING_PAGE", "CUSTOM_BOOKING_PAGE", "FINANCIAL"],
  },
  assistant: {
    id: "assistant",
    name: "Assistente",
    priceInCents: 3000,
    description: "Tudo do Profissional + assistente virtual de agendamento por fluxos (sem IA generativa).",
    features: [
      "CORE_AGENDA",
      "FULL_HISTORY",
      "BASIC_BOOKING_PAGE",
      "CUSTOM_BOOKING_PAGE",
      "FINANCIAL",
      "ASSISTANT",
    ],
  },
};

export const PLAN_ORDER: PlanType[] = ["free", "essential", "professional", "assistant"];

export function planHasFeature(establishment: Establishment | null | undefined, feature: Feature): boolean {
  if (!establishment) return false;
  return PLAN_CATALOG[establishment.plan]?.features.includes(feature) ?? false;
}

export function planLabel(plan: PlanType): string {
  return PLAN_CATALOG[plan]?.name ?? plan;
}
