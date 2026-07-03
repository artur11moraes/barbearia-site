import type { BarberBooking } from "../../../types/api";
import { formatPriceFromCents } from "../../../lib/format";

interface Props {
  booking: BarberBooking;
  onCancel: (id: number) => void;
}

export function BookingCard({ booking, onCancel }: Props) {
  return (
    <div className="p-5 border border-slate-grey flex justify-between items-start">
      <div>
        <p className="font-serif text-body-lg text-on-surface">{booking.client_name}</p>
        <p className="font-sans text-brass-accent mt-1" style={{ fontSize: 10 }}>
          {booking.service_name}
          {booking.price_cents != null ? ` · ${formatPriceFromCents(booking.price_cents)}` : ""}
        </p>
        <p className="font-sans text-on-surface-variant text-sm mt-2">
          {booking.date} — {booking.time}
        </p>
        <p className="font-sans text-on-surface-variant text-xs mt-1">
          {booking.client_phone} · #{booking.confirmation_code}
        </p>
      </div>
      <button
        className="font-sans text-error hover:opacity-80"
        style={{ fontSize: 10 }}
        onClick={() => onCancel(booking.id)}
      >
        CANCELAR
      </button>
    </div>
  );
}
