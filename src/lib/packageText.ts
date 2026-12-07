import type { Financing } from "@/data/packages";
import { formatMXN } from "@/lib/format";

/** Textos derivados de un paquete editado en /admin (no se guardan en D1). */

export function priceLabel(price: number, suffix?: string): string {
  return `${formatMXN(price)}${suffix ?? ""}`;
}

/** Forma de pago a partir del financiamiento: "20% anticipo y el resto en cuotas de 1 a 3 meses". */
export function paymentText({ depositRate, termMonths }: Pick<Financing, "depositRate" | "termMonths">): string {
  const deposit = Math.round(depositRate * 100);
  if (!termMonths?.length) return `2 pagos: ${deposit}% anticipo / ${100 - deposit}% al entregar`;
  const min = Math.min(...termMonths);
  const max = Math.max(...termMonths);
  const range = min === max ? `${min}` : `${min} a ${max}`;
  return `${deposit}% anticipo y el resto en cuotas de ${range} ${max === 1 ? "mes" : "meses"}`;
}
