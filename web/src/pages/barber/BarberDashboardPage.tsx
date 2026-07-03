import { useCallback, useEffect, useState } from "react";
import { barbershopConfig } from "../../config/barbershop.config";
import { api } from "../../lib/api";
import type { BarberBooking, BarberSession } from "../../types/api";
import { BookingCard } from "./components/BookingCard";

interface Props {
  session: BarberSession;
  onLogout: () => void;
}

export function BarberDashboardPage({ session, onLogout }: Props) {
  const [bookings, setBookings] = useState<BarberBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<BarberBooking[]>("/barber/bookings");
      setBookings(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const cancelBooking = async (id: number) => {
    await api.post(`/barber/bookings/${id}/cancel`);
    await loadBookings();
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-50 border-b border-slate-grey bg-surface/90 backdrop-blur-md">
        <div className="flex justify-between items-center w-full px-5 h-20 max-w-lg mx-auto">
          <h1 className="font-serif text-xl tracking-widest">{barbershopConfig.brand.name}</h1>
          <span className="font-sans text-label-caps text-brass-accent">PAINEL</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-5 py-10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="font-serif text-2xl">{session.name}</h2>
            <p className="font-sans text-brass-accent" style={{ fontSize: 10 }}>
              {(session.roleLabel ?? session.role_label ?? "").toUpperCase()}
            </p>
          </div>
          <button
            className="font-sans text-on-surface-variant hover:text-brass-accent"
            style={{ fontSize: 10 }}
            onClick={onLogout}
          >
            SAIR
          </button>
        </div>

        <p className="font-sans text-label-caps text-brass-accent mb-6">PRÓXIMOS AGENDAMENTOS</p>

        {loading && <p className="text-on-surface-variant text-sm">Carregando…</p>}

        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={cancelBooking} />
          ))}
        </div>

        {!loading && bookings.length === 0 && (
          <p className="text-on-surface-variant text-sm">Nenhum agendamento no momento.</p>
        )}
      </main>
    </div>
  );
}
