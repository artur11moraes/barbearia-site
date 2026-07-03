import type { Service } from "../../../types/api";
import { formatPriceFromCents } from "../../../lib/format";
import { Button } from "../../ui/Button";

interface Props {
  services: Service[];
  serviceId: number | null;
  onSelect: (serviceId: number) => void;
  customServiceText: string;
  onCustomServiceTextChange: (v: string) => void;
  onSelectCustom: () => void;
  onContinueCustom: () => void;
}

export function StepService({
  services,
  serviceId,
  onSelect,
  customServiceText,
  onCustomServiceTextChange,
  onSelectCustom,
  onContinueCustom,
}: Props) {
  const isCustomSelected = serviceId === null && customServiceText !== "";

  return (
    <div className="animate-fade-up">
      <p className="font-sans text-label-caps text-brass-accent mb-6">
        PASSO 01 — SELECIONE O SERVIÇO
      </p>
      <div className="space-y-4">
        {services.map((service) => (
          <label
            key={service.id}
            className="block p-5 border border-slate-grey hover:border-brass-accent transition-all cursor-pointer group"
          >
            <input
              className="hidden"
              type="radio"
              name="service"
              checked={serviceId === service.id}
              onChange={() => onSelect(service.id)}
            />
            <div className="flex justify-between items-center">
              <span className="font-serif text-body-lg text-on-surface">{service.name}</span>
              <span className="font-sans text-body-md text-on-surface-variant">
                {formatPriceFromCents(service.price_cents)}
              </span>
            </div>
          </label>
        ))}
        {services.length === 0 && (
          <p className="text-on-surface-variant text-sm">Carregando serviços…</p>
        )}

        <label className="block p-5 border border-slate-grey hover:border-brass-accent transition-all cursor-pointer group">
          <input
            className="hidden"
            type="radio"
            name="service"
            checked={isCustomSelected}
            onChange={onSelectCustom}
          />
          <div className="flex justify-between items-center">
            <span className="font-serif text-body-lg text-on-surface">Outros</span>
            <span className="font-sans text-body-md text-on-surface-variant">A combinar</span>
          </div>
        </label>

        {serviceId === null && (
          <div>
            <input
              className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
              type="text"
              placeholder="Descreva o que você precisa (ex: platinado, luzes...)"
              value={customServiceText}
              onChange={(e) => onCustomServiceTextChange(e.target.value)}
            />
            <Button
              className="mt-4"
              disabled={customServiceText.trim().length < 2}
              onClick={onContinueCustom}
            >
              CONTINUAR
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
