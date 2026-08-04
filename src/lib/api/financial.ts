import { api } from "./client";
import { FinanceRecord, FinanceStatus, FinanceSummary, PaymentMethod } from "@/types/api";

export interface CreateFinanceRecordInput {
  appointmentId?: string;
  amount: number;
  status: FinanceStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
}

export interface UpdateFinanceRecordInput {
  status?: FinanceStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
}

export const financialApi = {
  summary: (from?: string, to?: string) => {
    const usp = new URLSearchParams();
    if (from) usp.set("from", from);
    if (to) usp.set("to", to);
    const qs = usp.toString();
    return api.get<FinanceSummary>(`/api/financial/summary${qs ? `?${qs}` : ""}`);
  },
  list: (params: { page?: number; limit?: number; status?: FinanceStatus; from?: string; to?: string } = {}) => {
    const usp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") usp.set(k, String(v));
    });
    const qs = usp.toString();
    return api.getPaginated<FinanceRecord>(`/api/financial/records${qs ? `?${qs}` : ""}`);
  },
  getById: (id: string) => api.get<FinanceRecord>(`/api/financial/records/${id}`),
  create: (data: CreateFinanceRecordInput) => api.post<FinanceRecord>("/api/financial/records", data),
  update: (id: string, data: UpdateFinanceRecordInput) => api.patch<FinanceRecord>(`/api/financial/records/${id}`, data),
};
