import { api } from "./client";
import { Appointment, AvailabilityResult, BusinessHour, PublicEstablishmentProfile, Service } from "@/types/api";

export interface CreatePublicAppointmentInput {
  serviceId: string;
  date: string;
  startTime: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  notes?: string;
}

export const publicBookingApi = {
  getProfile: (slug: string) =>
    api.get<PublicEstablishmentProfile>(`/public/establishments/${slug}`, { auth: false }),
  getServices: (slug: string) => api.get<Service[]>(`/public/establishments/${slug}/services`, { auth: false }),
  getBusinessHours: (slug: string) =>
    api.get<BusinessHour[]>(`/public/establishments/${slug}/business-hours`, { auth: false }),
  getAvailability: (slug: string, serviceId: string, date: string) =>
    api.get<AvailabilityResult>(
      `/public/establishments/${slug}/availability?serviceId=${serviceId}&date=${date}`,
      { auth: false }
    ),
  createAppointment: (slug: string, data: CreatePublicAppointmentInput) =>
    api.post<Appointment>(`/public/establishments/${slug}/appointments`, data, { auth: false }),
};
