import { useEffect, useState } from "react";
import { useBookingWizard } from "./useBookingWizard";
import { StepService } from "./steps/StepService";
import { StepBarber } from "./steps/StepBarber";
import { StepDateTime } from "./steps/StepDateTime";
import { StepContact } from "./steps/StepContact";
import { StepSuccess } from "./steps/StepSuccess";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** Pré-seleciona o serviço (atalho de "agendar" a partir da lista de serviços). */
  presetServiceId?: number;
  /** Pré-seleciona o barbeiro (atalho de "agendar" a partir do card da equipe). */
  presetBarberId?: number;
}

/**
 * Bottom sheet (mobile) / diálogo centralizado (telas maiores) que hospeda o
 * assistente de 4 passos. Cada passo entra com um fade+subida (ver
 * `.animate-fade-up` em index.css, reativado via `key`).
 */
export function BookingModal({ isOpen, onClose, presetServiceId, presetBarberId }: Props) {
  const wizard = useBookingWizard(isOpen, { serviceId: presetServiceId, barberId: presetBarberId });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => setMounted(true));
      document.body.style.overflow = "hidden";
      return () => cancelAnimationFrame(id);
    }
    setMounted(false);
    document.body.style.overflow = "";
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-end sm:items-center justify-center">
      <div
        className={`absolute inset-0 bg-black/90 backdrop-blur-sm transition-opacity duration-500 ${
          mounted ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`relative bg-surface w-full max-w-lg mx-auto sm:h-auto max-h-[90vh] overflow-y-auto transform transition-transform duration-500 ease-out border-t sm:border border-slate-grey ${
          mounted ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-serif text-2xl">Agendamento</h3>
            <button
              className="text-on-surface-variant hover:text-on-surface"
              onClick={onClose}
              aria-label="Fechar agendamento"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {wizard.step === 1 && (
            <StepService
              key="step-1"
              services={wizard.services}
              serviceId={wizard.serviceId}
              onSelect={wizard.chooseService}
              customServiceText={wizard.customServiceText}
              onCustomServiceTextChange={wizard.setCustomServiceText}
              onSelectCustom={wizard.chooseCustomService}
              onContinueCustom={() => wizard.chooseBarber(wizard.barberId)}
            />
          )}

          {wizard.step === 2 && (
            <StepBarber
              key="step-2"
              barbers={wizard.barbers}
              barberId={wizard.barberId}
              onChoose={wizard.chooseBarber}
              onBack={wizard.goBack}
            />
          )}

          {wizard.step === 3 && (
            <StepDateTime
              key="step-3"
              dates={wizard.dates}
              selectedDate={wizard.selectedDate}
              onChooseDate={wizard.chooseDate}
              slots={wizard.slots}
              closedDay={wizard.closedDay}
              loadingSlots={wizard.loadingSlots}
              onChooseTime={wizard.chooseTime}
              error={wizard.error}
              onBack={wizard.goBack}
            />
          )}

          {wizard.step === 4 && (
            <StepContact
              key="step-4"
              name={wizard.name}
              onNameChange={wizard.setName}
              phone={wizard.phone}
              onPhoneChange={wizard.setPhone}
              onSubmit={wizard.confirm}
              submitting={wizard.submitting}
              error={wizard.error}
            />
          )}

          {wizard.step === "success" && (
            <StepSuccess key="step-success" result={wizard.result} onClose={onClose} />
          )}
        </div>
      </div>
    </div>
  );
}
