import { api } from "./client";
import { BusinessHour, ScheduleException, ScheduleExceptionType } from "@/types/api";

export interface BusinessHourDayInput {
  weekday: number;
  isClosed: boolean;
  startTime?: string | null;
  endTime?: string | null;
  breakStart?: string | null;
  breakEnd?: string | null;
}

export interface CreateExceptionInput {
  date: string;
  type: ScheduleExceptionType;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

export const businessHoursApi = {
  getWeek: () => api.get<BusinessHour[]>("/api/business-hours"),
  updateWeek: (days: BusinessHourDayInput[]) => api.put<BusinessHour[]>("/api/business-hours", { days }),
  listExceptions: (from?: string, to?: string) => {
    const usp = new URLSearchParams();
    if (from) usp.set("from", from);
    if (to) usp.set("to", to);
    const qs = usp.toString();
    return api.get<ScheduleException[]>(`/api/business-hours/exceptions${qs ? `?${qs}` : ""}`);
  },
  createException: (data: CreateExceptionInput) =>
    api.post<ScheduleException>("/api/business-hours/exceptions", data),
  deleteException: (id: string) => api.delete<{ message: string }>(`/api/business-hours/exceptions/${id}`),
};
