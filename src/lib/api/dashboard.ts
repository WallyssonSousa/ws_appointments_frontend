import { api } from "./client";
import { DashboardOverview } from "@/types/api";

export const dashboardApi = {
  overview: () => api.get<DashboardOverview>("/api/dashboard/overview"),
};
