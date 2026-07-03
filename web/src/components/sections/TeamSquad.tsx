import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { useScrollReveal } from "../../lib/useScrollReveal";
import { SectionLabel } from "../ui/SectionLabel";
import type { Barber } from "../../types/api";

interface Props {
  onSelectBarber: (barberId: number) => void;
}

export function TeamSquad({ onSelectBarber }: Props) {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [barbers, setBarbers] = useState<Barber[]>([]);

  useEffect(() => {
    api.get<Barber[]>("/barbers").then(setBarbers).catch(() => setBarbers([]));
  }, []);

  return (
    <section
      id="team"
      ref={ref}
      className={`py-20 md:py-40 bg-surface-container-low px-5 md:px-6 overflow-hidden transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionLabel>BARBER SQUAD</SectionLabel>

        <div className="flex space-x-6 overflow-x-auto pb-8 snap-x no-scrollbar">
          {barbers.map((member) => (
            <div key={member.id} className="flex-shrink-0 w-[280px] snap-center">
              <div className="h-[360px] bg-surface-container-highest mb-4 grayscale hover:grayscale-0 transition-all duration-700">
                {member.photo_url ? (
                  <div
                    className="w-full h-full bg-cover bg-center"
                    role="img"
                    aria-label={`Retrato de ${member.name}`}
                    style={{ backgroundImage: `url('${member.photo_url}')` }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-sm px-4 text-center">
                    Foto em breve
                  </div>
                )}
              </div>
              <h4 className="font-serif text-xl">{member.name}</h4>
              <p className="font-sans text-brass-accent" style={{ fontSize: 10 }}>
                {member.role_label}
              </p>
              {member.bio && (
                <p className="font-sans text-on-surface-variant text-sm mt-2">{member.bio}</p>
              )}
              <button
                onClick={() => onSelectBarber(member.id)}
                className="mt-4 font-sans text-brass-accent hover:text-secondary transition-colors border border-brass-accent px-4 py-2"
                style={{ fontSize: 12 }}
              >
                Agendar com {member.name.split(" ")[0]}
              </button>
            </div>
          ))}
          {barbers.length === 0 && (
            <p className="text-on-surface-variant text-sm">Carregando equipe…</p>
          )}
        </div>
      </div>
    </section>
  );
}
