import { useCallback, useEffect, useState } from "react";
import { api, ApiRequestError } from "../../lib/api";
import type { Barber, BarberSession } from "../../types/api";

export function useBarberSession() {
  const [session, setSession] = useState<BarberSession | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    api
      .get<BarberSession | null>("/barber/me")
      .then(setSession)
      .finally(() => setCheckingSession(false));

    api.get<Barber[]>("/barbers").then(setBarbers);
  }, []);

  const login = useCallback(async (barberId: number, pin: string) => {
    setLoginError(null);
    setLoggingIn(true);
    try {
      const data = await api.post<BarberSession>("/barber/login", { barberId, pin });
      setSession(data);
    } catch (err) {
      setLoginError(err instanceof ApiRequestError ? err.message : "Falha ao entrar.");
    } finally {
      setLoggingIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api.post("/barber/logout");
    setSession(null);
  }, []);

  return { session, checkingSession, barbers, login, loginError, loggingIn, logout };
}
