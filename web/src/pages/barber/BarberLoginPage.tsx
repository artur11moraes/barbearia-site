import { useState } from "react";
import { barbershopConfig } from "../../config/barbershop.config";
import { Button } from "../../components/ui/Button";
import { BarberSelectList } from "./components/BarberSelectList";
import type { Barber } from "../../types/api";

interface Props {
  barbers: Barber[];
  loginError: string | null;
  loggingIn: boolean;
  onLogin: (barberId: number, pin: string) => void;
}

export function BarberLoginPage({ barbers, loginError, loggingIn, onLogin }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pin, setPin] = useState("");

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-50 border-b border-slate-grey bg-surface/90 backdrop-blur-md">
        <div className="flex justify-between items-center w-full px-5 h-20 max-w-lg mx-auto">
          <h1 className="font-serif text-xl tracking-widest">{barbershopConfig.brand.name}</h1>
          <span className="font-sans text-label-caps text-brass-accent">PAINEL</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-5 py-10">
        <p className="font-sans text-label-caps text-brass-accent mb-6">ENTRAR</p>

        <BarberSelectList barbers={barbers} selectedId={selectedId} onSelect={setSelectedId} />

        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            PIN
          </label>
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface tracking-widest"
            type="password"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
        </div>

        {loginError && (
          <p className="mt-4 font-sans text-error" style={{ fontSize: 10 }}>
            {loginError}
          </p>
        )}

        <Button
          fullWidth
          className="mt-8"
          disabled={loggingIn || !selectedId}
          onClick={() => selectedId && onLogin(selectedId, pin)}
        >
          {loggingIn ? "ENTRANDO..." : "ENTRAR"}
        </Button>
      </main>
    </div>
  );
}
