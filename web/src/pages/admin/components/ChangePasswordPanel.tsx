import { useState } from "react";
import { api, ApiRequestError } from "../../../lib/api";
import { Button } from "../../../components/ui/Button";

export function ChangePasswordPanel() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setMessage(null);
    if (newPassword.length < 4) return setError("A nova senha precisa ter no mínimo 4 caracteres.");
    if (newPassword !== confirmPassword) return setError("As senhas não coincidem.");

    setSaving(true);
    try {
      await api.post("/owner/change-password", { currentPassword, newPassword });
      setMessage("Senha alterada com sucesso.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao alterar senha.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h3 className="font-serif text-xl mb-6">Trocar senha</h3>

      <div className="space-y-6 max-w-sm">
        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            SENHA ATUAL
          </label>
          <input
            type="password"
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            NOVA SENHA
          </label>
          <input
            type="password"
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="font-sans text-on-surface-variant block mb-2" style={{ fontSize: 10 }}>
            CONFIRMAR NOVA SENHA
          </label>
          <input
            type="password"
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        {error && (
          <p className="font-sans text-error" style={{ fontSize: 12 }}>
            {error}
          </p>
        )}
        {message && !error && (
          <p className="font-sans text-brass-accent" style={{ fontSize: 12 }}>
            {message}
          </p>
        )}

        <Button disabled={saving} onClick={submit}>
          {saving ? "Salvando..." : "Alterar senha"}
        </Button>
      </div>
    </div>
  );
}
