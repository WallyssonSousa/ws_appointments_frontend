import { api } from "./client";
import { Service } from "@/types/api";

export interface CreateServiceInput {
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  active?: boolean;
}

export type UpdateServiceInput = Partial<CreateServiceInput>;

export interface ListServicesQuery {
  page?: number;
  limit?: number;
  search?: string;
  active?: boolean;
  [key: string]: unknown;
}

function buildQuery(params: Record<string, unknown>): string {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") usp.set(k, String(v));
  });
  const qs = usp.toString();
  return qs ? `?${qs}` : "";
}

export const servicesApi = {
  list: (query: ListServicesQuery = {}) => api.getPaginated<Service>(`/api/services${buildQuery(query)}`),
  getById: (id: string) => api.get<Service>(`/api/services/${id}`),
  create: (data: CreateServiceInput) => api.post<Service>("/api/services", data),
  update: (id: string, data: UpdateServiceInput) => api.patch<Service>(`/api/services/${id}`, data),
  remove: (id: string) => api.delete<{ message: string }>(`/api/services/${id}`),
};
