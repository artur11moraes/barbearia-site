import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { formatPriceFromCents } from "../../lib/format";
import { useScrollReveal } from "../../lib/useScrollReveal";
import type { Service } from "../../types/api";
import { barbershopConfig } from "../../config/barbershop.config";
import { SectionLabel } from "../ui/SectionLabel";
import { Button } from "../ui/Button";

interface Props {
  onSelectService: (serviceId: number) => void;
}

export function Services({ onSelectService }: Props) {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [services, setServices] = useState<Service[]>([]);
  const { signatureService } = barbershopConfig;

  useEffect(() => {
    api.get<Service[]>("/services").then(setServices).catch(() => setServices([]));
  }, []);

  return (
    <section
      id="services"
      ref={ref}
      className={`py-20 md:py-40 px-5 md:px-6 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionLabel>SERVIÇOS EXCLUSIVOS</SectionLabel>

        <div className="space-y-12">
          {services.map((service, i) => (
            <button
              key={service.id}
              onClick={() => onSelectService(service.id)}
              className="flex items-end w-full text-left hover:opacity-80 transition-opacity"
            >
              <span
                className={`font-serif text-2xl text-on-surface ${
                  i === services.length - 1 ? "text-brass-accent" : ""
                }`}
              >
                {service.name}
              </span>
              <div className="dotted-leader" />
              <span
                className={`font-sans text-on-surface-variant ${
                  i === services.length - 1 ? "font-bold" : ""
                }`}
              >
                {formatPriceFromCents(service.price_cents)}
              </span>
            </button>
          ))}
          {services.length === 0 && (
            <p className="text-on-surface-variant text-sm">Carregando serviços…</p>
          )}
        </div>

        <div className="mt-16 border border-slate-grey p-8 flex flex-col items-center text-center">
          <h4 className="font-serif text-xl mb-4 italic">{signatureService.title}</h4>
          <p className="font-sans text-on-surface-variant text-sm mb-6">
            {signatureService.description}
          </p>
          <Button variant="ghost">{signatureService.ctaLabel}</Button>
        </div>
      </div>
    </section>
  );
}
