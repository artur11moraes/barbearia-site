import { barbershopConfig } from "../../config/barbershop.config";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function NavigationDrawer({ isOpen, onClose }: Props) {
  return (
    <div
      className={`fixed inset-0 z-60 ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <nav
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-surface border-r border-slate-grey h-full w-80 transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-8">
          <span className="font-serif text-headline-md text-on-surface block mb-12">
            EST. {barbershopConfig.brand.foundedYear}
          </span>
          <div className="flex flex-col space-y-8">
            {barbershopConfig.navigation.map((item, i) => (
              <a
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center space-x-4 pl-4 font-sans text-label-caps transition-colors ${
                  i === 0
                    ? "text-brass-accent border-l-2 border-brass-accent"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span>{item.label.toUpperCase()}</span>
              </a>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
