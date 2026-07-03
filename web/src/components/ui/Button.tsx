import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "solid" | "ghost" | "text";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  solid:
    "bg-brass-accent text-on-primary hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:active:scale-100",
  ghost:
    "border border-brass-accent text-brass-accent hover:bg-brass-accent hover:text-on-primary disabled:opacity-50",
  text: "text-on-surface-variant hover:text-brass-accent disabled:opacity-50",
};

/** Shared CTA button — sharp corners, uppercase label, brand color states. */
export function Button({
  variant = "solid",
  fullWidth,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`font-sans text-button uppercase tracking-widest transition-all duration-300 px-8 py-4 ${
        fullWidth ? "w-full" : ""
      } ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
