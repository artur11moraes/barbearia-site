import { useEffect, useState } from "react";
import { api, ApiRequestError } from "../../../lib/api";
import type { BusinessHour } from "../../../types/api";
import { Button } from "../../../components/ui/Button";

const WEEKDAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export function HoursPanel() {
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api.get<BusinessHour[]>("/business-hours").then(setHours);
  }, []);

  const update = (weekday: number, field: keyof BusinessHour, value: string | boolean) => {
    setHours((prev) => prev.map((h) => (h.weekday === weekday ? { ...h, [field]: value } : h)));
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await api.put("/admin/business-hours", hours);
      setMessage("Horário de funcionamento atualizado.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Falha ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h3 className="font-serif text-xl mb-2">Horário de funcionamento</h3>
      <p className="font-sans text-on-surface-variant text-sm mb-6">
        Define quais dias e horários aparecem no agendamento do site — os horários (a cada 30 min)
        são gerados automaticamente a partir daqui.
      </p>

      <div className="space-y-3 mb-6">
        {hours
          .slice()
          .sort((a, b) => a.weekday - b.weekday)
          .map((h) => (
            <div key={h.weekday} className="p-4 border border-slate-grey">
              <div className="flex items-center justify-between mb-3">
                <span className="font-sans text-on-surface">{WEEKDAY_NAMES[h.weekday]}</span>
                <label className="flex items-center gap-2 font-sans text-on-surface-variant text-sm">
                  <input
                    type="checkbox"
                    checked={h.isClosed}
                    onChange={(e) => update(h.weekday, "isClosed", e.target.checked)}
                  />
                  Fechado
                </label>
              </div>
              {!h.isClosed && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-sans text-on-surface-variant block mb-1" style={{ fontSize: 10 }}>
                      ABRE
                    </label>
                    <input
                      type="time"
                      value={h.openTime}
                      onChange={(e) => update(h.weekday, "openTime", e.target.value)}
                      className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-1 text-on-surface [color-scheme:dark]"
                    />
                  </div>
                  <div>
                    <label className="font-sans text-on-surface-variant block mb-1" style={{ fontSize: 10 }}>
                      FECHA
                    </label>
                    <input
                      type="time"
                      value={h.closeTime}
                      onChange={(e) => update(h.weekday, "closeTime", e.target.value)}
                      className="w-full bg-transparent border-b border-slate-grey focus:border-brass-accent outline-none py-1 text-on-surface [color-scheme:dark]"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
      </div>

      {error && (
        <p className="mb-4 font-sans text-error" style={{ fontSize: 12 }}>
          {error}
        </p>
      )}
      {message && !error && (
        <p className="mb-4 font-sans text-brass-accent" style={{ fontSize: 12 }}>
          {message}
        </p>
      )}

      <Button disabled={saving} onClick={save}>
        {saving ? "Salvando..." : "Salvar horários"}
      </Button>
    </div>
  );
}
