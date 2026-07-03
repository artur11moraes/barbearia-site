/**
 * Thin fetch wrapper around the Express API.
 *
 * In dev, Vite proxies `/api/*` to the backend (see vite.config.ts), so a
 * relative path is enough — no CORS setup needed. In production, the
 * frontend (Netlify) and backend (Render/Railway/etc.) live on different
 * domains, so `VITE_API_URL` must point at the deployed backend, e.g.
 * `https://sua-barbearia-api.onrender.com`. Set it in Netlify's build
 * environment variables — without it, this falls back to the relative
 * `/api` path used for local dev and for `node server.js` serving both.
 */

import type { ApiError } from "../types/api";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

class ApiRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = (await res.json().catch(() => null)) as T | ApiError | null;

  if (!res.ok) {
    const message = (data as ApiError | null)?.error ?? "Erro inesperado. Tente novamente.";
    throw new ApiRequestError(message, res.status);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};

export { ApiRequestError };
