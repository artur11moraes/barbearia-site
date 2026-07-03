import { useState } from "react";
import { barbershopConfig } from "../../config/barbershop.config";
import { Button } from "../../components/ui/Button";

interface Props {
  busy: boolean;
  error: string | null;
  onSetup: (name: string, password: string) => void;
}

export function OwnerSetupPage({ busy, error, onSetup }: Props) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = () => {
    setLocalError(null);
    if (!name.trim()) return setLocalError("Informe seu nome.");
    if (password.length < 4) return setLocalError("A senha precisa ter no mínimo 4 caracteres.");
    if (password !== confirm) return setLocalError("As senhas não coincidem.");
    onSetup(name.trim(), password);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-50 border-b border-slate-grey bg-surface/90 backdrop-blur-md">
        <div className="flex justify-between items-center w-full px-5 h-20 max-w-lg mx-auto">
          <h1 className="font-serif text-xl tracking-widest">{barbershopConfig.brand.name}</h1>
          <span className="font-sans text-label-caps text-brass-accent">ÁREA DO DONO</span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-5 py-10">
        <p className="font-sans text-label-caps text-brass-accent mb-2">PRIMEIRO ACESSO</p>
        <h2 className="font-serif text-2xl mb-6">Criar conta do dono</h2>
        <p className="font-sans text-on-surface-variant text-sm mb-8">
          Essa conta controla os serviços, a equipe e o horário de funcionamento do site. Guarde bem
          a senha — sem servidor de e-mail, a recuperação exige acesso direto ao servidor.
        </p>

        <div className="space-y-6">
          <div>
            <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
              SEU NOME
            </label>
            <input
              className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
              NOVA SENHA
            </label>
            <input
              type="password"
              className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
              CONFIRMAR SENHA
            </label>
            <input
              type="password"
              className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>

          {(localError || error) && (
            <p className="font-sans text-error" style={{ fontSize: 10 }}>
              {localError ?? error}
            </p>
          )}

          <Button fullWidth disabled={busy} onClick={submit}>
            {busy ? "CRIANDO..." : "CRIAR CONTA"}
          </Button>
        </div>
      </main>
    </div>
  );
}
