import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { formatPriceFromCents } from "../../../lib/format";
import type { AdminBooking } from "../../../types/api";

export function BookingsPanel() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get<AdminBooking[]>("/admin/bookings");
      setBookings(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id: number) => {
    await api.post(`/admin/bookings/${id}/cancel`);
    await load();
  };

  return (
    <div>
      <h3 className="font-serif text-xl mb-2">Todos os agendamentos</h3>
      <p className="font-sans text-on-surface-variant text-sm mb-6">
        Visão de toda a barbearia, não só de um barbeiro específico.
      </p>

      {loading && <p className="text-on-surface-variant text-sm">Carregando…</p>}

      <div className="space-y-4">
        {bookings.map((booking) => (
          <div key={booking.id} className="p-4 border border-slate-grey flex justify-between items-start gap-3">
            <div>
              <p className="font-serif text-body-lg text-on-surface">{booking.client_name}</p>
              <p className="font-sans text-brass-accent mt-1" style={{ fontSize: 10 }}>
                {booking.service_name}
                {booking.price_cents != null ? ` · ${formatPriceFromCents(booking.price_cents)}` : ""}
              </p>
              <p className="font-sans text-on-surface-variant text-sm mt-2">
                {booking.date} — {booking.time} · com {booking.barber_name}
              </p>
              <p className="font-sans text-on-surface-variant text-xs mt-1">
                {booking.client_phone} · #{booking.confirmation_code}
              </p>
            </div>
            <button
              className="font-sans text-error hover:opacity-80 shrink-0"
              style={{ fontSize: 10 }}
              onClick={() => cancel(booking.id)}
            >
              CANCELAR
            </button>
          </div>
        ))}
      </div>

      {!loading && bookings.length === 0 && (
        <p className="text-on-surface-variant text-sm">Nenhum agendamento no momento.</p>
      )}
    </div>
  );
}
