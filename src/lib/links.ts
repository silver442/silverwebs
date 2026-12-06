import { siteConfig } from "@/config/site";

export function whatsappUrl(text: string): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/**
 * Cambia parámetros de la URL actual sin recargar ni crear entradas en el historial.
 * Next.js sincroniza `useSearchParams` con `history.replaceState`. `null` o "" borra el parámetro.
 */
export function replaceSearchParams(updates: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(updates)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url);
}
