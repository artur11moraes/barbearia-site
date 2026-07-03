import { barbershopConfig } from "../../config/barbershop.config";

interface Props {
  onMenuClick: () => void;
  onBookClick: () => void;
}

export function Header({ onMenuClick, onBookClick }: Props) {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md border-b border-slate-grey bg-surface/80">
      <div className="flex justify-between items-center w-full px-5 md:px-6 max-w-[1280px] mx-auto h-20">
        <button
          className="text-brass-accent transition-all duration-300 active:opacity-80"
          onClick={onMenuClick}
          aria-label="Abrir menu"
        >
          <span className="material-symbols-outlined icon-lg">menu</span>
        </button>
        <h1 className="font-serif text-headline-md tracking-widest text-on-surface">
          {barbershopConfig.brand.name}
        </h1>
        <button
          className="font-sans text-label-caps text-brass-accent hover:text-secondary transition-colors duration-300"
          onClick={onBookClick}
        >
          BOOK NOW
        </button>
      </div>
    </header>
  );
}
