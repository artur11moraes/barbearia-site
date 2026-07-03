import { useEffect, useState } from "react";
import { api, ApiRequestError } from "../../../lib/api";
import type { AdminBarber } from "../../../types/api";
import { Button } from "../../../components/ui/Button";

interface DraftBarber {
  name: string;
  roleLabel: string;
  bio: string;
  photoUrl: string;
}

const EMPTY_DRAFT: DraftBarber = { name: "", roleLabel: "", bio: "", photoUrl: "" };

function toDraft(barber: AdminBarber): DraftBarber {
  return { name: barber.name, roleLabel: barber.role_label, bio: barber.bio, photoUrl: barber.photo_url };
}

export function BarbersPanel() {
  const [barbers, setBarbers] = useState<AdminBarber[]>([]);
  const [drafts, setDrafts] = useState<Record<number, DraftBarber>>({});
  const [pinDrafts, setPinDrafts] = useState<Record<number, string>>({});
  const [newBarber, setNewBarber] = useState<DraftBarber>(EMPTY_DRAFT);
  const [newPin, setNewPin] = useState("");
  const [savingId, setSavingId] = useState<number | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const data = await api.get<AdminBarber[]>("/admin/barbers");
    setBarbers(data);
    setDrafts(Object.fromEntries(data.map((b) => [b.id, toDraft(b)])));
  };

  useEffect(() => {
    load();
  }, []);

  const updateDraft = (id: number, field: keyof DraftBarber, value: string) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const saveExisting = async (barber: AdminBarber) => {
    const draft = drafts[barber.id];
    if (!draft) return;
    setSavingId(barber.id);
    setError(null);
    setMessage(null);
    try {
      await api.put(`/admin/barbers/${barber.id}`, {
        name: draft.name.trim(),
        roleLabel: draft.roleLabel.trim(),
        bio: draft.bio,
        photoUrl: draft.photoUrl,
      });
      setMessage("Barbeiro atualizado.");
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao salvar.");
    } finally {
      setSavingId(null);
    }
  };

  const toggleActive = async (barber: AdminBarber) => {
    setError(null);
    try {
      await api.put(`/admin/barbers/${barber.id}`, { active: !barber.active });
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao atualizar.");
    }
  };

  const resetPin = async (barber: AdminBarber) => {
    const pin = pinDrafts[barber.id];
    if (!pin || !/^\d{4}$/.test(pin)) {
      setError("O novo PIN precisa ter exatamente 4 dígitos.");
      return;
    }
    setError(null);
    await api.post(`/admin/barbers/${barber.id}/reset-pin`, { pin });
    setPinDrafts((prev) => ({ ...prev, [barber.id]: "" }));
    setMessage(`PIN de ${barber.name} redefinido.`);
  };

  const createBarber = async () => {
    if (!newBarber.name.trim() || !newBarber.roleLabel.trim()) return;
    if (!/^\d{4}$/.test(newPin)) {
      setError("O PIN inicial precisa ter exatamente 4 dígitos.");
      return;
    }
    setSavingId("new");
    setError(null);
    setMessage(null);
    try {
      await api.post("/admin/barbers", {
        name: newBarber.name.trim(),
        roleLabel: newBarber.roleLabel.trim(),
        bio: newBarber.bio,
        photoUrl: newBarber.photoUrl,
        pin: newPin,
      });
      setNewBarber(EMPTY_DRAFT);
      setNewPin("");
      setMessage("Barbeiro criado.");
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao criar barbeiro.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <h3 className="font-serif text-xl mb-2">Equipe</h3>
      <p className="font-sans text-on-surface-variant text-sm mb-6">
        Cada barbeiro usa o PIN para entrar em <code className="text-brass-accent">/barber</code> e
        ver a própria agenda. "Desativar" tira o barbeiro do site sem apagar o histórico dele.
      </p>

      <div className="space-y-6 mb-8">
        {barbers.map((barber) => {
          const draft = drafts[barber.id];
          if (!draft) return null;
          return (
            <div
              key={barber.id}
              className={`p-4 border ${barber.active ? "border-slate-grey" : "border-slate-grey opacity-50"}`}
            >
              <div className="space-y-3 mb-3">
                <input
                  className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  value={draft.name}
                  onChange={(e) => updateDraft(barber.id, "name", e.target.value)}
                  placeholder="Nome"
                />
                <input
                  className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  value={draft.roleLabel}
                  onChange={(e) => updateDraft(barber.id, "roleLabel", e.target.value)}
                  placeholder="Especialidade (ex: MASTER BARBER)"
                />
                <textarea
                  className="w-full bg-transparent border border-slate-grey focus:border-brass-accent outline-none py-2 px-2 text-on-surface text-sm"
                  value={draft.bio}
                  onChange={(e) => updateDraft(barber.id, "bio", e.target.value)}
                  placeholder="Bio curta (opcional)"
                  rows={2}
                />
                <input
                  className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  value={draft.photoUrl}
                  onChange={(e) => updateDraft(barber.id, "photoUrl", e.target.value)}
                  placeholder="URL da foto (opcional)"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 mb-3">
                <Button
                  variant="ghost"
                  className="!px-4 !py-2"
                  disabled={savingId === barber.id}
                  onClick={() => saveExisting(barber)}
                >
                  {savingId === barber.id ? "Salvando..." : "Salvar"}
                </Button>
                <button
                  className="font-sans text-on-surface-variant hover:text-brass-accent"
                  style={{ fontSize: 11 }}
                  onClick={() => toggleActive(barber)}
                >
                  {barber.active ? "Desativar" : "Reativar"}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-grey">
                <input
                  className="w-24 bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-1 text-on-surface tracking-widest"
                  value={pinDrafts[barber.id] ?? ""}
                  onChange={(e) => setPinDrafts((prev) => ({ ...prev, [barber.id]: e.target.value }))}
                  placeholder="Novo PIN"
                  maxLength={4}
                />
                <button
                  className="font-sans text-brass-accent hover:opacity-80"
                  style={{ fontSize: 11 }}
                  onClick={() => resetPin(barber)}
                >
                  Redefinir PIN
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border border-dashed border-slate-grey">
        <p className="font-sans text-label-caps text-brass-accent mb-4">NOVO BARBEIRO</p>
        <div className="space-y-3 mb-3">
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newBarber.name}
            onChange={(e) => setNewBarber((b) => ({ ...b, name: e.target.value }))}
            placeholder="Nome"
          />
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newBarber.roleLabel}
            onChange={(e) => setNewBarber((b) => ({ ...b, roleLabel: e.target.value }))}
            placeholder="Especialidade"
          />
          <textarea
            className="w-full bg-transparent border border-slate-grey focus:border-brass-accent outline-none py-2 px-2 text-on-surface text-sm"
            value={newBarber.bio}
            onChange={(e) => setNewBarber((b) => ({ ...b, bio: e.target.value }))}
            placeholder="Bio curta (opcional)"
            rows={2}
          />
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newBarber.photoUrl}
            onChange={(e) => setNewBarber((b) => ({ ...b, photoUrl: e.target.value }))}
            placeholder="URL da foto (opcional)"
          />
          <input
            className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface tracking-widest"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value)}
            placeholder="PIN inicial (4 dígitos)"
            maxLength={4}
          />
        </div>
        <Button
          disabled={savingId === "new" || !newBarber.name.trim() || !newBarber.roleLabel.trim()}
          onClick={createBarber}
        >
          {savingId === "new" ? "Criando..." : "+ Adicionar barbeiro"}
        </Button>
      </div>

      {error && (
        <p className="mt-4 font-sans text-error" style={{ fontSize: 12 }}>
          {error}
        </p>
      )}
      {message && !error && (
        <p className="mt-4 font-sans text-brass-accent" style={{ fontSize: 12 }}>
          {message}
        </p>
      )}
    </div>
  );
}
