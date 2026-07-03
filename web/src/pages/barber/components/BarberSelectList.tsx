import type { Barber } from "../../../types/api";

interface Props {
  barbers: Barber[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

export function BarberSelectList({ barbers, selectedId, onSelect }: Props) {
  return (
    <div className="space-y-4 mb-8">
      {barbers.map((barber) => (
        <label
          key={barber.id}
          className={`block p-4 border transition-all cursor-pointer ${
            selectedId === barber.id
              ? "border-brass-accent"
              : "border-slate-grey hover:border-brass-accent"
          }`}
        >
          <input
            className="hidden"
            type="radio"
            name="barber"
            checked={selectedId === barber.id}
            onChange={() => onSelect(barber.id)}
          />
          <span className="font-sans text-on-surface block">{barber.name}</span>
          <span className="block font-sans text-brass-accent mt-1" style={{ fontSize: 10 }}>
            {barber.role_label}
          </span>
        </label>
      ))}
    </div>
  );
}
