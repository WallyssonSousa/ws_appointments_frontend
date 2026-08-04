"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/auth";
import { establishmentsApi } from "@/lib/api/establishments";
import { clearTokens, getStoredRefreshToken, persistTokens } from "@/lib/auth/cookies";
import { setAccessToken } from "@/lib/api/client";
import { Establishment, User } from "@/types/api";

interface AuthContextValue {
  user: User | null;
  establishment: Establishment | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshEstablishment: () => Promise<void>;
  setEstablishment: (establishment: Establishment) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [establishment, setEstablishmentState] = useState<Establishment | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const bootstrap = useCallback(async () => {
    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) {
      setLoading(false);
      return;
    }
    try {
      const authRes = await authApi.refresh(refreshToken);
      persistTokens(authRes.accessToken, authRes.refreshToken);
      setAccessToken(authRes.accessToken);
      setUser(authRes.user);
      try {
        const est = await establishmentsApi.getMine();
        setEstablishmentState(est);
      } catch {
        setEstablishmentState(null);
      }
    } catch {
      clearTokens();
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    persistTokens(res.accessToken, res.refreshToken);
    setAccessToken(res.accessToken);
    setUser(res.user);
    try {
      const est = await establishmentsApi.getMine();
      setEstablishmentState(est);
    } catch {
      setEstablishmentState(null);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await authApi.register({ name, email, password });
    persistTokens(res.accessToken, res.refreshToken);
    setAccessToken(res.accessToken);
    setUser(res.user);
    setEstablishmentState(null);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = getStoredRefreshToken();
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // ignore
    }
    clearTokens();
    setAccessToken(null);
    setUser(null);
    setEstablishmentState(null);
    router.push("/login");
  }, [router]);

  const refreshEstablishment = useCallback(async () => {
    const est = await establishmentsApi.getMine();
    setEstablishmentState(est);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      establishment,
      loading,
      login,
      register,
      logout,
      refreshEstablishment,
      setEstablishment: setEstablishmentState,
    }),
    [user, establishment, loading, login, register, logout, refreshEstablishment]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  return ctx;
}
