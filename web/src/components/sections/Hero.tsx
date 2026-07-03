import { barbershopConfig } from "../../config/barbershop.config";
import { Button } from "../ui/Button";

interface Props {
  onBookClick: () => void;
}

export function Hero({ onBookClick }: Props) {
  const { hero } = barbershopConfig;

  return (
    <section className="relative h-[651px] md:h-[751px] w-full flex items-end overflow-hidden">
      <div className="absolute inset-0 animate-hero-zoom">
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent z-10" />
        <div
          className="w-full h-full bg-cover bg-center"
          role="img"
          aria-label={hero.imageAlt}
          style={{ backgroundImage: `url('${hero.imageUrl}')` }}
        />
      </div>
      <div className="relative z-20 px-5 md:px-6 pb-16 max-w-[1280px] mx-auto w-full">
        <h2 className="font-serif text-headline-lg-mobile md:text-headline-lg text-white mb-4 animate-fade-up whitespace-pre-line">
          {hero.headline}
        </h2>
        <p className="font-sans text-on-surface-variant mb-8 max-w-xs md:max-w-md animate-fade-up">
          {hero.subheadline}
        </p>
        <Button onClick={onBookClick} className="hover:scale-105 active:scale-95">
          {hero.ctaLabel}
        </Button>
      </div>
    </section>
  );
}
