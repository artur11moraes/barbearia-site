import type { AvailabilitySlot, BookingDate } from "../../../types/api";
import { Button } from "../../ui/Button";

interface Props {
  dates: BookingDate[];
  selectedDate: string | null;
  onChooseDate: (date: string) => void;
  slots: AvailabilitySlot[];
  closedDay: boolean;
  loadingSlots: boolean;
  onChooseTime: (time: string) => void;
  error: string | null;
  onBack: () => void;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function StepDateTime({
  dates,
  selectedDate,
  onChooseDate,
  slots,
  closedDay,
  loadingSlots,
  onChooseTime,
  error,
  onBack,
}: Props) {
  const isQuickPick = dates.some((d) => d.date === selectedDate);
  const allBooked = !loadingSlots && !closedDay && slots.length > 0 && slots.every((s) => !s.available);

  return (
    <div className="animate-fade-up">
      <p className="font-sans text-label-caps text-brass-accent mb-6">PASSO 03 — DATA & HORÁRIO</p>

      <div className="grid grid-cols-3 gap-3 mb-4">
        {dates.map((d) => {
          const active = d.date === selectedDate;
          return (
            <button
              key={d.date}
              disabled={d.closed}
              onClick={() => onChooseDate(d.date)}
              className={`p-3 border font-sans text-label-caps text-center transition-colors ${
                d.closed
                  ? "border-slate-grey opacity-30 cursor-not-allowed"
                  : active
                    ? "border-brass-accent bg-brass-accent text-on-primary"
                    : "border-slate-grey hover:bg-brass-accent hover:text-on-primary"
              }`}
              style={{ fontSize: 10 }}
            >
              {d.label}
              <br />
              {d.dayNum} {d.monthAbbr}
            </button>
          );
        })}
      </div>

      <div className="mb-8">
        <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
          OU ESCOLHA OUTRA DATA
        </label>
        <input
          type="date"
          min={todayISO()}
          value={!isQuickPick ? (selectedDate ?? "") : ""}
          onChange={(e) => e.target.value && onChooseDate(e.target.value)}
          className="w-full bg-transparent border border-slate-grey focus:border-brass-accent outline-none py-2 px-3 text-on-surface [color-scheme:dark]"
        />
      </div>

      {closedDay && (
        <p className="mb-4 font-sans text-label-caps text-error" style={{ fontSize: 10 }}>
          Estamos fechados nessa data. Escolha outro dia.
        </p>
      )}

      {!closedDay && (
        <div className="grid grid-cols-4 gap-2">
          {loadingSlots && (
            <p className="col-span-4 text-on-surface-variant text-xs">Carregando horários…</p>
          )}
          {!loadingSlots &&
            slots.map((slot) => (
              <button
                key={slot.time}
                disabled={!slot.available}
                onClick={() => onChooseTime(slot.time)}
                className={
                  slot.available
                    ? "p-2 border border-slate-grey text-xs hover:border-brass-accent"
                    : "p-2 border border-slate-grey text-xs opacity-30 line-through cursor-not-allowed"
                }
              >
                {slot.time}
              </button>
            ))}
        </div>
      )}

      {(allBooked || error) && (
        <p className="mt-4 font-sans text-label-caps text-error" style={{ fontSize: 10 }}>
          {error ?? "Nenhum horário disponível nesta data. Escolha outra data."}
        </p>
      )}

      <Button variant="text" className="mt-8 !px-0 !py-0 flex items-center space-x-2" onClick={onBack}>
        <span className="material-symbols-outlined icon-sm">arrow_back</span>
        <span style={{ fontSize: 10 }}>VOLTAR</span>
      </Button>
    </div>
  );
}
