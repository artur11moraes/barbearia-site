import { useState } from "react";
import { barbershopConfig } from "../config/barbershop.config";
import { api, ApiRequestError } from "../lib/api";
import { Button } from "../components/ui/Button";

export function CancelBookingPage() {
  const [confirmationCode, setConfirmationCode] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setError(null);
    if (!confirmationCode.trim() || !phone.trim()) {
      setError("Informe o código de confirmação e o telefone usados no agendamento.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/bookings/cancel", { confirmationCode: confirmationCode.trim(), phone: phone.trim() });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Erro de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-50 border-b border-slate-grey bg-surface/90 backdrop-blur-md">
        <div className="flex justify-between items-center w-full px-5 h-20 max-w-lg mx-auto">
          <a href="/" className="font-serif text-xl tracking-widest">
            {barbershopConfig.brand.name}
          </a>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-5 py-10">
        {done ? (
          <div className="text-center py-10">
            <span
              className="material-symbols-outlined icon-xl text-brass-accent mb-6 inline-block"
              style={{ fontVariationSettings: "'wght' 200" }}
            >
              check_circle
            </span>
            <h2 className="font-serif text-2xl mb-4">Agendamento cancelado</h2>
            <p className="font-sans text-on-surface-variant mb-10">
              Seu horário foi liberado. Se quiser, agende um novo pela página inicial.
            </p>
            <Button variant="ghost" onClick={() => (window.location.href = "/")}>
              VOLTAR AO SITE
            </Button>
          </div>
        ) : (
          <>
            <p className="font-sans text-label-caps text-brass-accent mb-2">CANCELAR AGENDAMENTO</p>
            <h2 className="font-serif text-2xl mb-6">Precisa desmarcar?</h2>
            <p className="font-sans text-on-surface-variant text-sm mb-8">
              Informe o código de confirmação (enviado na tela de agendamento) e o telefone usado na
              hora de marcar.
            </p>

            <div className="space-y-6">
              <div>
                <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
                  CÓDIGO DE CONFIRMAÇÃO
                </label>
                <input
                  className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface tracking-widest uppercase"
                  value={confirmationCode}
                  onChange={(e) => setConfirmationCode(e.target.value)}
                />
              </div>
              <div>
                <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
                  WHATSAPP USADO NO AGENDAMENTO
                </label>
                <input
                  className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              {error && (
                <p className="font-sans text-error" style={{ fontSize: 12 }}>
                  {error}
                </p>
              )}

              <Button fullWidth disabled={submitting} onClick={submit}>
                {submitting ? "CANCELANDO..." : "CANCELAR AGENDAMENTO"}
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
