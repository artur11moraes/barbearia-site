import { barbershopConfig } from "../../config/barbershop.config";

export function Footer() {
  const { brand, contact, footer } = barbershopConfig;

  return (
    <footer id="contact" className="w-full border-t border-slate-grey bg-surface-container-lowest">
      <div className="w-full py-20 px-5 md:px-6 max-w-[1280px] mx-auto">
        <div className="flex flex-col space-y-12">
          <div>
            <h2 className="font-serif text-headline-lg text-brass-accent mb-6">{brand.name}</h2>
            <p className="font-sans text-on-surface-variant mb-4">
              {contact.addressLines.map((line) => (
                <span key={line}>
                  {line}
                  <br />
                </span>
              ))}
            </p>
            <a
              className="font-sans text-label-caps text-brass-accent flex items-center space-x-2 hover:text-secondary transition-all"
              href={contact.mapsUrl}
              target="_blank"
              rel="noreferrer"
            >
              <span className="material-symbols-outlined icon-sm">location_on</span>
              <span>VER NO MAPA</span>
            </a>
          </div>

          <div className="flex flex-col space-y-4">
            <a
              href={contact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="bg-slate-grey/20 border border-slate-grey text-on-surface font-sans text-button py-4 flex items-center justify-center space-x-3 transition-colors hover:bg-slate-grey/40"
            >
              <span className="material-symbols-outlined">chat</span>
              <span>FALAR NO WHATSAPP</span>
            </a>
          </div>

          <div className="pt-12 border-t border-slate-grey flex flex-col space-y-6">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {footer.legalLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="font-sans text-on-surface-variant hover:text-brass-accent transition-colors"
                  style={{ fontSize: 10 }}
                >
                  {link.label.toUpperCase()}
                </a>
              ))}
            </div>
            <p className="font-sans text-on-surface-variant" style={{ fontSize: 10 }}>
              {footer.copyright}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
