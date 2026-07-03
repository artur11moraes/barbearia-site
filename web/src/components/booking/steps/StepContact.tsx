import { Button } from "../../ui/Button";

interface Props {
  name: string;
  onNameChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string | null;
}

export function StepContact({
  name,
  onNameChange,
  phone,
  onPhoneChange,
  onSubmit,
  submitting,
  error,
}: Props) {
  return (
    <div className="animate-fade-up">
      <p className="font-sans text-label-caps text-brass-accent mb-6">PASSO 04 — SEUS DADOS</p>
      <div className="space-y-6">
        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            NOME COMPLETO
          </label>
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
          />
        </div>
        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            WHATSAPP
          </label>
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            type="tel"
            placeholder="(11) 99999-9999"
            value={phone}
            onChange={(e) => onPhoneChange(e.target.value)}
          />
        </div>

        {error && (
          <p className="font-sans text-error" style={{ fontSize: 10 }}>
            {error}
          </p>
        )}

        <Button fullWidth className="mt-2" disabled={submitting} onClick={onSubmit}>
          {submitting ? "PROCESSANDO..." : "CONFIRMAR AGENDAMENTO"}
        </Button>
      </div>
    </div>
  );
}
