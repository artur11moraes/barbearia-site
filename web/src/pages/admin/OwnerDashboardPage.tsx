import { useState } from "react";
import { barbershopConfig } from "../../config/barbershop.config";
import type { OwnerSession } from "../../types/api";
import { ServicesPanel } from "./components/ServicesPanel";
import { BarbersPanel } from "./components/BarbersPanel";
import { HoursPanel } from "./components/HoursPanel";
import { BookingsPanel } from "./components/BookingsPanel";
import { ChangePasswordPanel } from "./components/ChangePasswordPanel";

type Tab = "bookings" | "services" | "barbers" | "hours" | "password";

const TABS: { id: Tab; label: string }[] = [
  { id: "bookings", label: "Agendamentos" },
  { id: "services", label: "Serviços" },
  { id: "barbers", label: "Equipe" },
  { id: "hours", label: "Horários" },
  { id: "password", label: "Senha" },
];

interface Props {
  session: OwnerSession;
  onLogout: () => void;
}

export function OwnerDashboardPage({ session, onLogout }: Props) {
  const [tab, setTab] = useState<Tab>("bookings");

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-50 border-b border-slate-grey bg-surface/90 backdrop-blur-md">
        <div className="flex justify-between items-center w-full px-5 h-20 max-w-3xl mx-auto">
          <div>
            <h1 className="font-serif text-xl tracking-widest">{barbershopConfig.brand.name}</h1>
            <span className="font-sans text-brass-accent" style={{ fontSize: 10 }}>
              PAINEL DO DONO · {session.name.toUpperCase()}
            </span>
          </div>
          <button
            className="font-sans text-on-surface-variant hover:text-brass-accent"
            style={{ fontSize: 11 }}
            onClick={onLogout}
          >
            SAIR
          </button>
        </div>
      </header>

      <div className="border-b border-slate-grey overflow-x-auto no-scrollbar">
        <div className="flex max-w-3xl mx-auto px-5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-4 font-sans whitespace-nowrap border-b-2 transition-colors ${
                tab === t.id
                  ? "border-brass-accent text-brass-accent"
                  : "border-transparent text-on-surface-variant hover:text-on-surface"
              }`}
              style={{ fontSize: 13 }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-5 py-10">
        {tab === "bookings" && <BookingsPanel />}
        {tab === "services" && <ServicesPanel />}
        {tab === "barbers" && <BarbersPanel />}
        {tab === "hours" && <HoursPanel />}
        {tab === "password" && <ChangePasswordPanel />}
      </main>
    </div>
  );
}
