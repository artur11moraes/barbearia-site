import { barbershopConfig } from "../../config/barbershop.config";
import { useScrollReveal } from "../../lib/useScrollReveal";
import { Button } from "../ui/Button";

export function Membership() {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const { membership } = barbershopConfig;

  return (
    <section
      id="membership"
      ref={ref}
      className={`py-20 md:py-40 px-5 md:px-6 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      <div className="max-w-[1280px] mx-auto relative border border-brass-accent/30 p-8 overflow-hidden">
        <div className="absolute -right-12 -top-12 opacity-5">
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 200, fontVariationSettings: "'wght' 100" }}
          >
            military_tech
          </span>
        </div>

        <h3 className="font-sans text-label-caps text-brass-accent mb-4">MEMBERSHIP</h3>
        <h2 className="font-serif text-headline-lg-mobile mb-6">{membership.title}</h2>

        <div className="space-y-4 mb-10">
          {membership.perks.map((perk) => (
            <div key={perk} className="flex items-center space-x-3">
              <span className="material-symbols-outlined text-brass-accent">check_circle</span>
              <p className="font-sans text-on-surface">{perk}</p>
            </div>
          ))}
        </div>

        <p className="font-serif text-3xl mb-8">
          {membership.priceLabel}{" "}
          <span className="text-sm font-sans text-on-surface-variant">{membership.priceSuffix}</span>
        </p>

        <Button fullWidth>{membership.ctaLabel}</Button>
      </div>
    </section>
  );
}
