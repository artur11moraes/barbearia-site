import type { CreateBookingResponse } from "../../../types/api";
import { Button } from "../../ui/Button";

interface Props {
  result: CreateBookingResponse | null;
  onClose: () => void;
}

export function StepSuccess({ result, onClose }: Props) {
  return (
    <div className="animate-fade-up text-center py-10">
      <span
        className="material-symbols-outlined icon-xl text-brass-accent mb-6 inline-block"
        style={{ fontVariationSettings: "'wght' 200" }}
      >
        check_circle
      </span>
      <h4 className="font-serif text-3xl mb-4">Agendado!</h4>
      <p className="font-sans text-on-surface-variant mb-4">
        {result ? (
          <>
            {result.serviceName} com {result.barberName} em {result.date} às {result.time}.
            <br />
            Código de confirmação: <span className="text-brass-accent">{result.confirmationCode}</span>.
          </>
        ) : (
          "Enviamos os detalhes do seu ritual para o seu WhatsApp."
        )}
      </p>
      <p className="font-sans text-on-surface-variant text-sm mb-10">
        Guarde esse código — ele e o seu WhatsApp são usados para cancelar o horário em{" "}
        <a href="/cancelar" className="text-brass-accent hover:underline">
          /cancelar
        </a>
        .
      </p>
      <Button variant="ghost" onClick={onClose}>
        FECHAR
      </Button>
    </div>
  );
}
