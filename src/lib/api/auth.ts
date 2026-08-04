import { api } from "./client";
import { User } from "@/types/api";

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>("/api/auth/register", data, { auth: false }),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>("/api/auth/login", data, { auth: false }),

  refresh: (refreshToken: string) =>
    api.post<AuthResponse>("/api/auth/refresh", { refreshToken }, { auth: false }),

  logout: (refreshToken: string) => api.post<{ message: string }>("/api/auth/logout", { refreshToken }),

  me: () => api.get<User>("/api/auth/me"),

  forgotPassword: (email: string) =>
    api.post<{ message: string; devResetToken?: string }>("/api/auth/forgot-password", { email }, { auth: false }),

  resetPassword: (data: { token: string; newPassword: string }) =>
    api.post<{ message: string }>("/api/auth/reset-password", data, { auth: false }),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post<{ message: string }>("/api/auth/change-password", data),
};
