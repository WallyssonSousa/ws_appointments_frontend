import { clearTokens, getStoredRefreshToken, persistTokens } from "@/lib/auth/cookies";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333";

export class ApiError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(message: string, code: string, status: number, details?: unknown) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

let accessTokenMemory: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessTokenMemory = token;
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
  establishmentId?: string;
  /** Não tenta refresh automático (usado pelo próprio fluxo de refresh) */
  skipRefresh?: boolean;
}

async function doFetch<T>(path: string, options: RequestOptions): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (options.auth !== false && accessTokenMemory) {
    headers.set("Authorization", `Bearer ${accessTokenMemory}`);
  }
  if (options.establishmentId) {
    headers.set("x-establishment-id", options.establishmentId);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    // resposta sem corpo
  }

  const parsed = json as { success?: boolean; data?: T; error?: { code: string; message: string; details?: unknown }; meta?: T extends unknown ? never : never } | null;

  if (!res.ok || !parsed?.success) {
    const code = parsed?.error?.code ?? "UNKNOWN_ERROR";
    const message = parsed?.error?.message ?? "Ocorreu um erro inesperado. Tente novamente.";

    if (res.status === 401 && options.auth !== false && !options.skipRefresh) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return doFetch<T>(path, { ...options, skipRefresh: true });
      }
    }

    throw new ApiError(message, code, res.status, parsed?.error?.details);
  }

  return (parsed as { data: T }).data;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        clearTokens();
        setAccessToken(null);
        return null;
      }
      persistTokens(json.data.accessToken, json.data.refreshToken);
      setAccessToken(json.data.accessToken);
      return json.data.accessToken as string;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

async function doFetchPaginated<T>(path: string, options: RequestOptions): Promise<PaginatedResponse<T>> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (options.auth !== false && accessTokenMemory) {
    headers.set("Authorization", `Bearer ${accessTokenMemory}`);
  }
  if (options.establishmentId) {
    headers.set("x-establishment-id", options.establishmentId);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const json = await res.json();

  if (!res.ok || !json?.success) {
    if (res.status === 401 && !options.skipRefresh) {
      const newToken = await refreshAccessToken();
      if (newToken) return doFetchPaginated<T>(path, { ...options, skipRefresh: true });
    }
    throw new ApiError(json?.error?.message ?? "Erro inesperado", json?.error?.code ?? "UNKNOWN_ERROR", res.status);
  }

  return { items: json.data as T[], meta: json.meta };
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => doFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    doFetch<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    doFetch<T>(path, { ...options, method: "PATCH", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    doFetch<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: RequestOptions) => doFetch<T>(path, { ...options, method: "DELETE" }),
  getPaginated: <T>(path: string, options?: RequestOptions) => doFetchPaginated<T>(path, { ...options, method: "GET" }),
};
