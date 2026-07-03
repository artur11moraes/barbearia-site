import type { Barber } from "../../../types/api";
import { Button } from "../../ui/Button";

interface Props {
  barbers: Barber[];
  barberId: number | null;
  onChoose: (barberId: number | null) => void;
  onBack: () => void;
}

export function StepBarber({ barbers, barberId, onChoose, onBack }: Props) {
  return (
    <div className="animate-fade-up">
      <p className="font-sans text-label-caps text-brass-accent mb-6">PASSO 02 — ESCOLHA O BARBEIRO</p>

      <div className="space-y-4">
        <label className="block p-5 border border-slate-grey hover:border-brass-accent transition-all cursor-pointer">
          <input
            className="hidden"
            type="radio"
            name="barber"
            checked={barberId === null}
            onChange={() => onChoose(null)}
          />
          <span className="font-serif text-body-lg text-on-surface">Sem preferência</span>
          <p className="font-sans text-on-surface-variant text-sm mt-1">
            Deixamos o primeiro barbeiro disponível te atender.
          </p>
        </label>

        {barbers.map((barber) => (
          <label
            key={barber.id}
            className="block p-5 border border-slate-grey hover:border-brass-accent transition-all cursor-pointer"
          >
            <input
              className="hidden"
              type="radio"
              name="barber"
              checked={barberId === barber.id}
              onChange={() => onChoose(barber.id)}
            />
            <span className="font-serif text-body-lg text-on-surface">{barber.name}</span>
            <p className="font-sans text-brass-accent mt-1" style={{ fontSize: 10 }}>
              {barber.role_label}
            </p>
          </label>
        ))}
      </div>

      <Button variant="text" className="mt-8 !px-0 !py-0 flex items-center space-x-2" onClick={onBack}>
        <span className="material-symbols-outlined icon-sm">arrow_back</span>
        <span style={{ fontSize: 10 }}>VOLTAR</span>
      </Button>
    </div>
  );
}
