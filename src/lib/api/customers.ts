import { api } from "./client";
import { Customer, CustomerHistory } from "@/types/api";

export interface CreateCustomerInput {
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}

export type UpdateCustomerInput = Partial<CreateCustomerInput>;

export interface ListCustomersQuery {
  page?: number;
  limit?: number;
  search?: string;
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

export const customersApi = {
  list: (query: ListCustomersQuery = {}) => api.getPaginated<Customer>(`/api/customers${buildQuery(query)}`),
  getById: (id: string) => api.get<Customer>(`/api/customers/${id}`),
  history: (id: string) => api.get<CustomerHistory>(`/api/customers/${id}/history`),
  create: (data: CreateCustomerInput) => api.post<Customer>("/api/customers", data),
  update: (id: string, data: UpdateCustomerInput) => api.patch<Customer>(`/api/customers/${id}`, data),
  remove: (id: string) => api.delete<{ message: string }>(`/api/customers/${id}`),
};
