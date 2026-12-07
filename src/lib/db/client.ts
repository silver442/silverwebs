import "server-only";
import { connection } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type Bindings = Partial<Pick<CloudflareEnv, "DB" | "MEDIA">>;

/**
 * Bindings de Cloudflare de la petición actual. `connection()` excluye del prerender a quien
 * lo llame: los datos de D1 siempre se leen al momento de la petición. Va fuera del
 * try/catch para no atrapar la señal con la que Next.js pospone el render.
 */
async function getBindings(): Promise<Bindings> {
  await connection();
  try {
    const { env } = await getCloudflareContext({ async: true });
    return { DB: env.DB, MEDIA: env.MEDIA };
  } catch (error) {
    // Fuera del Worker (p. ej. `next dev` sin bindings) no hay contexto de Cloudflare.
    console.warn("Contexto de Cloudflare no disponible:", error);
    return {};
  }
}

export async function getDb(): Promise<D1Database | null> {
  return (await getBindings()).DB ?? null;
}

export async function getMedia(): Promise<R2Bucket | null> {
  return (await getBindings()).MEDIA ?? null;
}

const DEFAULT_MEDIA_URL = "https://media.silverwebs.dev";

/** URL pública de un objeto de R2 (`proyectos/altralum.webp` → https://media…/proyectos/altralum.webp). */
export function mediaUrl(key: string): string {
  const base = (process.env.NEXT_PUBLIC_MEDIA_URL || DEFAULT_MEDIA_URL).replace(/\/+$/, "");
  return `${base}/${key.replace(/^\/+/, "")}`;
}

/** Lee una columna *_json; si el texto está corrupto devuelve `fallback`. */
export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}
