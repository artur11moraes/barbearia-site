import { useState } from "react";
import { barbershopConfig } from "../../config/barbershop.config";
import { Button } from "../../components/ui/Button";

interface Props {
  busy: boolean;
  error: string | null;
  onLogin: (password: string) => void;
}

export function OwnerLoginPage({ busy, error, onLogin }: Props) {
  const [password, setPassword] = useState("");

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-50 border-b border-slate-grey bg-surface/90 backdrop-blur-md">
        <div className="flex justify-between items-center w-full px-5 h-20 max-w-lg mx-auto">
          <h1 className="font-serif text-xl tracking-widest">{barbershopConfig.brand.name}</h1>
          <span className="font-sans text-label-caps text-brass-accent">ÁREA DO DONO</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-5 py-10">
        <p className="font-sans text-label-caps text-brass-accent mb-6">ENTRAR</p>

        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            SENHA
          </label>
          <input
            type="password"
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onLogin(password)}
          />
        </div>

        {error && (
          <p className="mt-4 font-sans text-error" style={{ fontSize: 10 }}>
            {error}
          </p>
        )}

        <Button fullWidth className="mt-8" disabled={busy} onClick={() => onLogin(password)}>
          {busy ? "ENTRANDO..." : "ENTRAR"}
        </Button>

        <p className="mt-6 font-sans text-on-surface-variant text-xs">
          Esqueceu a senha? Não há recuperação por e-mail. Rode{" "}
          <code className="text-brass-accent">node reset-owner-password.js "nova senha"</code> no
          servidor para redefinir.
        </p>
      </main>
    </div>
  );
}
