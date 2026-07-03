import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { centsToReaisInput, reaisInputToCents } from "../../../lib/format";
import type { AdminService } from "../../../types/api";
import { Button } from "../../../components/ui/Button";

interface DraftService {
  name: string;
  price: string;
  durationMin: string;
}

const EMPTY_DRAFT: DraftService = { name: "", price: "", durationMin: "45" };

function toDraft(service: AdminService): DraftService {
  return {
    name: service.name,
    price: centsToReaisInput(service.price_cents),
    durationMin: String(service.duration_min),
  };
}

export function ServicesPanel() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [drafts, setDrafts] = useState<Record<number, DraftService>>({});
  const [newService, setNewService] = useState<DraftService>(EMPTY_DRAFT);
  const [savingId, setSavingId] = useState<number | "new" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const data = await api.get<AdminService[]>("/admin/services");
    setServices(data);
    setDrafts(Object.fromEntries(data.map((s) => [s.id, toDraft(s)])));
  };

  useEffect(() => {
    load();
  }, []);

  const updateDraft = (id: number, field: keyof DraftService, value: string) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const saveExisting = async (service: AdminService) => {
    const draft = drafts[service.id];
    if (!draft) return;
    setSavingId(service.id);
    setMessage(null);
    await api.put(`/admin/services/${service.id}`, {
      name: draft.name.trim(),
      priceCents: reaisInputToCents(draft.price),
      durationMin: Number.parseInt(draft.durationMin, 10) || service.duration_min,
    });
    setSavingId(null);
    setMessage("Serviço atualizado.");
    await load();
  };

  const toggleActive = async (service: AdminService) => {
    await api.put(`/admin/services/${service.id}`, { active: !service.active });
    await load();
  };

  const createService = async () => {
    if (!newService.name.trim()) return;
    setSavingId("new");
    setMessage(null);
    await api.post("/admin/services", {
      name: newService.name.trim(),
      priceCents: reaisInputToCents(newService.price),
      durationMin: Number.parseInt(newService.durationMin, 10) || 45,
    });
    setNewService(EMPTY_DRAFT);
    setSavingId(null);
    setMessage("Serviço criado.");
    await load();
  };

  return (
    <div>
      <h3 className="font-serif text-xl mb-2">Serviços</h3>
      <p className="font-sans text-on-surface-variant text-sm mb-6">
        "Desativar" esconde o serviço do site sem apagar o histórico de agendamentos que já usaram
        ele.
      </p>

      <div className="space-y-4 mb-8">
        {services.map((service) => {
          const draft = drafts[service.id];
          if (!draft) return null;
          return (
            <div
              key={service.id}
              className={`p-4 border ${service.active ? "border-slate-grey" : "border-slate-grey opacity-50"}`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_90px] gap-3 mb-3">
                <input
                  className="bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  value={draft.name}
                  onChange={(e) => updateDraft(service.id, "name", e.target.value)}
                  placeholder="Nome do serviço"
                />
                <input
                  className="bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  value={draft.price}
                  onChange={(e) => updateDraft(service.id, "price", e.target.value)}
                  placeholder="Preço (R$)"
                  inputMode="decimal"
                />
                <input
                  className="bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
                  value={draft.durationMin}
                  onChange={(e) => updateDraft(service.id, "durationMin", e.target.value)}
                  placeholder="Min"
                  inputMode="numeric"
                />
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  className="!px-4 !py-2"
                  disabled={savingId === service.id}
                  onClick={() => saveExisting(service)}
                >
                  {savingId === service.id ? "Salvando..." : "Salvar"}
                </Button>
                <button
                  className="font-sans text-on-surface-variant hover:text-brass-accent"
                  style={{ fontSize: 11 }}
                  onClick={() => toggleActive(service)}
                >
                  {service.active ? "Desativar" : "Reativar"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border border-dashed border-slate-grey">
        <p className="font-sans text-label-caps text-brass-accent mb-4">NOVO SERVIÇO</p>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_90px] gap-3 mb-3">
          <input
            className="bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newService.name}
            onChange={(e) => setNewService((s) => ({ ...s, name: e.target.value }))}
            placeholder="Nome do serviço"
          />
          <input
            className="bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newService.price}
            onChange={(e) => setNewService((s) => ({ ...s, price: e.target.value }))}
            placeholder="Preço (R$)"
            inputMode="decimal"
          />
          <input
            className="bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-2 text-on-surface"
            value={newService.durationMin}
            onChange={(e) => setNewService((s) => ({ ...s, durationMin: e.target.value }))}
            placeholder="Min"
            inputMode="numeric"
          />
        </div>
        <Button disabled={savingId === "new" || !newService.name.trim()} onClick={createService}>
          {savingId === "new" ? "Criando..." : "+ Adicionar serviço"}
        </Button>
      </div>

      {message && (
        <p className="mt-4 font-sans text-brass-accent" style={{ fontSize: 12 }}>
          {message}
        </p>
      )}
    </div>
  );
}
