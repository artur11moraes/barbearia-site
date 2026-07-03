import { barbershopConfig } from "../../config/barbershop.config";
import { useScrollReveal } from "../../lib/useScrollReveal";

export function Testimonials() {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const { testimonial } = barbershopConfig;

  return (
    <section
      id="testimonials"
      ref={ref}
      className={`py-20 md:py-40 bg-surface-container-low px-5 md:px-6 transition-all duration-700 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      <div className="max-w-[1280px] mx-auto text-center">
        <div className="flex justify-center space-x-1 mb-8">
          {Array.from({ length: testimonial.rating }).map((_, i) => (
            <span
              key={i}
              className="material-symbols-outlined text-brass-accent"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              star
            </span>
          ))}
        </div>
        <blockquote className="font-serif text-2xl italic mb-6 leading-relaxed">
          “{testimonial.quote}”
        </blockquote>
        <cite className="font-sans text-label-caps text-on-surface-variant block not-italic">
          — {testimonial.author}, {testimonial.role}
        </cite>
      </div>
    </section>
  );
}
