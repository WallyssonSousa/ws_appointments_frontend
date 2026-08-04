import { api } from "./client";
import { Establishment, PlanType } from "@/types/api";

export interface CreateEstablishmentInput {
  name: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  timezone?: string;
  primaryColor?: string;
  secondaryColor?: string;
}

export type UpdateEstablishmentInput = Partial<CreateEstablishmentInput> & {
  logoUrl?: string | null;
  coverImageUrl?: string | null;
};

export const establishmentsApi = {
  create: (data: CreateEstablishmentInput) => api.post<Establishment>("/api/establishments", data),
  getMine: () => api.get<Establishment>("/api/establishments/me"),
  update: (data: UpdateEstablishmentInput) => api.patch<Establishment>("/api/establishments/me", data),
  changePlan: (plan: PlanType) => api.patch<Establishment>("/api/establishments/me/plan", { plan }),
};
