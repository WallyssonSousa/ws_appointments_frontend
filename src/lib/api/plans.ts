import { api } from "./client";
import { PlanDefinition } from "@/types/api";

export const plansApi = {
  list: () => api.get<PlanDefinition[]>("/api/plans", { auth: false }),
};
