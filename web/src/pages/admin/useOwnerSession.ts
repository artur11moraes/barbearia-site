import { useCallback, useEffect, useState } from "react";
import { api, ApiRequestError } from "../../lib/api";
import type { OwnerSession } from "../../types/api";

export function useOwnerSession() {
  const [session, setSession] = useState<OwnerSession | null>(null);
  const [accountExists, setAccountExists] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [status, me] = await Promise.all([
      api.get<{ exists: boolean }>("/owner/status"),
      api.get<OwnerSession | null>("/owner/me"),
    ]);
    setAccountExists(status.exists);
    setSession(me);
  }, []);

  useEffect(() => {
    refresh().finally(() => setChecking(false));
  }, [refresh]);

  const setup = useCallback(async (name: string, password: string) => {
    setError(null);
    setBusy(true);
    try {
      const data = await api.post<OwnerSession>("/owner/setup", { name, password });
      setSession(data);
      setAccountExists(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao criar conta.");
    } finally {
      setBusy(false);
    }
  }, []);

  const login = useCallback(async (password: string) => {
    setError(null);
    setBusy(true);
    try {
      const data = await api.post<OwnerSession>("/owner/login", { password });
      setSession(data);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao entrar.");
    } finally {
      setBusy(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api.post("/owner/logout");
    setSession(null);
  }, []);

  return { session, accountExists, checking, busy, error, setup, login, logout };
}
