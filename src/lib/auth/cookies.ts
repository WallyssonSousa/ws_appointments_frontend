"use client";

const ACCESS_COOKIE = "aws_at";
const REFRESH_COOKIE = "aws_rt";

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === "undefined") return;
  const secure = typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0`;
}

export function persistTokens(accessToken: string, refreshToken: string) {
  // O accessToken fica também em cookie apenas para o middleware conseguir
  // decidir rapidamente se deve redirecionar (UX de roteamento). A real
  // validação de autorização acontece sempre no backend a cada requisição.
  setCookie(ACCESS_COOKIE, accessToken, 60 * 15);
  setCookie(REFRESH_COOKIE, refreshToken, 60 * 60 * 24 * 30);
}

export function getStoredAccessToken(): string | null {
  return getCookie(ACCESS_COOKIE);
}

export function getStoredRefreshToken(): string | null {
  return getCookie(REFRESH_COOKIE);
}

export function clearTokens() {
  deleteCookie(ACCESS_COOKIE);
  deleteCookie(REFRESH_COOKIE);
}
