export function formatPriceFromCents(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/** Para campos de edição do painel do dono: 12000 -> "120.00" */
export function centsToReaisInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** Para campos de edição do painel do dono: "120,00" ou "120.00" -> 12000 */
export function reaisInputToCents(value: string): number {
  const normalized = value.replace(",", ".");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}
