import { useCallback, useEffect, useState } from "react";
import { api, ApiRequestError } from "../../lib/api";
import type {
  AvailabilityResponse,
  AvailabilitySlot,
  Barber,
  BookingDate,
  CreateBookingResponse,
  Service,
} from "../../types/api";

export type WizardStep = 1 | 2 | 3 | 4 | "success";

interface Preset {
  serviceId?: number;
  barberId?: number;
}

/**
 * Encapsulates todo o estado e chamadas de API do agendamento de 4 passos:
 *   1. serviço (ou "Outros")  2. barbeiro (ou "sem preferência")
 *   3. data + horário         4. dados de contato -> confirmação
 *
 * Mantido como hook (em vez de espalhar fetch pelos componentes de cada
 * passo) para os componentes ficarem simples/apresentacionais.
 */
export function useBookingWizard(isOpen: boolean, preset?: Preset) {
  const [step, setStep] = useState<WizardStep>(1);

  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [customServiceText, setCustomServiceText] = useState("");

  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [barberId, setBarberId] = useState<number | null>(null); // null = sem preferência

  const [dates, setDates] = useState<BookingDate[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [closedDay, setClosedDay] = useState(false);

  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateBookingResponse | null>(null);

  // Reset tudo e (re)carrega dados de referência sempre que o modal abre.
  useEffect(() => {
    if (!isOpen) return;

    setServiceId(preset?.serviceId ?? null);
    setCustomServiceText("");
    setBarberId(preset?.barberId ?? null);
    setSelectedTime(null);
    setName("");
    setPhone("");
    setError(null);
    setResult(null);
    // Se um serviço ou barbeiro já veio pré-selecionado (atalho de "agendar
    // agora" nas seções de Serviços/Equipe), pula direto para o próximo passo.
    setStep(preset?.serviceId ? 2 : 1);

    api.get<Service[]>("/services").then(setServices).catch(() => setError("Não foi possível carregar os serviços."));
    api.get<Barber[]>("/barbers").then(setBarbers);
    api.get<BookingDate[]>("/dates").then((d) => {
      setDates(d);
      const firstOpen = d.find((x) => !x.closed) ?? d[0];
      setSelectedDate(firstOpen?.date ?? null);
    });
  }, [isOpen, preset?.serviceId, preset?.barberId]);

  const loadSlots = useCallback(
    async (date: string) => {
      setLoadingSlots(true);
      setError(null);
      try {
        const query = barberId ? `date=${date}&barberId=${barberId}` : `date=${date}`;
        const data = await api.get<AvailabilityResponse>(`/availability?${query}`);
        setClosedDay(data.closed);
        setSlots(data.slots);
      } finally {
        setLoadingSlots(false);
      }
    },
    [barberId]
  );

  useEffect(() => {
    if (selectedDate) void loadSlots(selectedDate);
  }, [selectedDate, loadSlots]);

  const chooseService = (id: number) => {
    setServiceId(id);
    setCustomServiceText("");
    setStep(2);
  };

  const chooseCustomService = () => {
    setServiceId(null);
  };

  const chooseBarber = (id: number | null) => {
    setBarberId(id);
    setStep(3);
  };

  const chooseDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const chooseTime = (time: string) => {
    setSelectedTime(time);
    setStep(4);
  };

  const goBack = () => setStep((s) => (typeof s === "number" && s > 1 ? ((s - 1) as WizardStep) : 1));

  const confirm = async () => {
    setError(null);

    const hasService = !!serviceId || customServiceText.trim().length >= 2;
    if (!hasService || !selectedDate || !selectedTime) {
      setError("Selecione um serviço, data e horário antes de continuar.");
      return;
    }
    if (!name.trim()) return setError("Informe seu nome completo.");
    if (!phone.trim()) return setError("Informe seu WhatsApp.");

    setSubmitting(true);
    try {
      const data = await api.post<CreateBookingResponse>("/bookings", {
        name: name.trim(),
        phone: phone.trim(),
        serviceId: serviceId ?? undefined,
        customServiceText: serviceId ? undefined : customServiceText.trim(),
        barberId: barberId ?? undefined,
        date: selectedDate,
        time: selectedTime,
      });
      setResult(data);
      setStep("success");
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
        if (err.status === 409 && selectedDate) await loadSlots(selectedDate);
      } else {
        setError("Erro de conexão. Tente novamente.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    step,
    services,
    serviceId,
    chooseService,
    customServiceText,
    setCustomServiceText,
    chooseCustomService,
    barbers,
    barberId,
    chooseBarber,
    dates,
    selectedDate,
    chooseDate,
    slots,
    closedDay,
    loadingSlots,
    selectedTime,
    chooseTime,
    name,
    setName,
    phone,
    setPhone,
    goBack,
    confirm,
    submitting,
    error,
    result,
  };
}
