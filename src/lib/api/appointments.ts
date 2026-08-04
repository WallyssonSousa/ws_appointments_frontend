import { api } from "./client";
import { Appointment, AppointmentStatus } from "@/types/api";

export interface CreateAppointmentInput {
  serviceId: string;
  date: string;
  startTime: string;
  notes?: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export interface RescheduleAppointmentInput {
  date: string;
  startTime: string;
}

export interface ListAppointmentsQuery {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  status?: AppointmentStatus;
  customerId?: string;
  serviceId?: string;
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

export const appointmentsApi = {
  list: (query: ListAppointmentsQuery = {}) => api.getPaginated<Appointment>(`/api/appointments${buildQuery(query)}`),
  getById: (id: string) => api.get<Appointment>(`/api/appointments/${id}`),
  create: (data: CreateAppointmentInput) => api.post<Appointment>("/api/appointments", data),
  reschedule: (id: string, data: RescheduleAppointmentInput) =>
    api.patch<Appointment>(`/api/appointments/${id}/reschedule`, data),
  updateNotes: (id: string, notes: string | null) => api.patch<Appointment>(`/api/appointments/${id}/notes`, { notes }),
  confirm: (id: string) => api.post<Appointment>(`/api/appointments/${id}/confirm`, {}),
  cancel: (id: string, reason?: string) => api.post<Appointment>(`/api/appointments/${id}/cancel`, { reason }),
  complete: (id: string) => api.post<Appointment>(`/api/appointments/${id}/complete`, {}),
  noShow: (id: string) => api.post<Appointment>(`/api/appointments/${id}/no-show`, {}),
};
