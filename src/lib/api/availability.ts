import { api } from "./client";
import { AvailabilityResult } from "@/types/api";

export const availabilityApi = {
  get: (serviceId: string, date: string) =>
    api.get<AvailabilityResult>(`/api/availability?serviceId=${serviceId}&date=${date}`),
};
