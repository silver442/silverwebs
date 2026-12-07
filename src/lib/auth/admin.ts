import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Sesión del panel /admin sin dependencias: un token `payload.firma` (HMAC-SHA256 con
 * Web Crypto) en una cookie HttpOnly. Rotar ADMIN_SESSION_SECRET o cambiar ADMIN_EMAIL
 * invalida todas las sesiones abiertas.
 */

export const SESSION_COOKIE = "sw_admin_session";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const MIN_SECRET_LENGTH = 32;

interface AdminConfig {
  email: string;
  password: string;
  secret: string;
}

export interface AdminSession {
  email: string;
  expiresAt: number;
}

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(binary, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

/** Secretos en runtime: bindings de Cloudflare y, como respaldo, `process.env` (`next dev`). */
async function getAdminConfig(): Promise<AdminConfig | null> {
  let env: Partial<CloudflareEnv> = {};
  try {
    env = (await getCloudflareContext({ async: true })).env;
  } catch {
    // Fuera del Worker no hay contexto de Cloudflare.
  }
  const email = env.ADMIN_EMAIL || process.env.ADMIN_EMAIL;
  const password = env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
  const secret = env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (!email || !password || !secret || secret.length < MIN_SECRET_LENGTH) return null;
  return { email: email.trim().toLowerCase(), password, secret };
}

export async function isAdminConfigured(): Promise<boolean> {
  return (await getAdminConfig()) !== null;
}

function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/**
 * Comparación en tiempo constante: se comparan los HMAC de ambos textos (mismo largo
 * siempre), byte a byte y sin cortar en la primera diferencia.
 */
async function timingSafeEqual(key: CryptoKey, a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([
    crypto.subtle.sign("HMAC", key, encoder.encode(a)),
    crypto.subtle.sign("HMAC", key, encoder.encode(b)),
  ]);
  const x = new Uint8Array(da);
  const y = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/** Valida credenciales y, si son correctas, devuelve el token de sesión firmado. */
export async function createSessionForCredentials(
  email: string,
  password: string,
): Promise<{ token: string } | { error: "not-configured" | "invalid" }> {
  const config = await getAdminConfig();
  if (!config) return { error: "not-configured" };

  const key = await hmacKey(config.secret);
  // Ambas comparaciones se evalúan siempre, para no revelar cuál falló por el tiempo.
  const [emailOk, passwordOk] = await Promise.all([
    timingSafeEqual(key, email.trim().toLowerCase(), config.email),
    timingSafeEqual(key, password, config.password),
  ]);
  if (!emailOk || !passwordOk) return { error: "invalid" };

  const payload = toBase64Url(
    encoder.encode(
      JSON.stringify({ sub: config.email, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS }),
    ),
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payload)));
  return { token: `${payload}.${toBase64Url(signature)}` };
}

async function verifySessionToken(token: string, config: AdminConfig): Promise<AdminSession | null> {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  const signatureBytes = fromBase64Url(signature);
  if (!signatureBytes) return null;

  // `verify` de Web Crypto compara la firma en tiempo constante.
  const key = await hmacKey(config.secret);
  const valid = await crypto.subtle.verify("HMAC", key, signatureBytes, encoder.encode(payload));
  if (!valid) return null;

  try {
    const bytes = fromBase64Url(payload);
    if (!bytes) return null;
    const data = JSON.parse(new TextDecoder().decode(bytes)) as { sub?: unknown; exp?: unknown };
    if (data.sub !== config.email || typeof data.exp !== "number") return null;
    if (data.exp * 1000 <= Date.now()) return null;
    return { email: data.sub, expiresAt: data.exp * 1000 };
  } catch {
    return null;
  }
}

/** Sesión de la petición actual, o `null` (lee la cookie: la ruta queda dinámica). */
export async function getAdminSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const config = await getAdminConfig();
  return config ? verifySessionToken(token, config) : null;
}

/** Para páginas de /admin: sin sesión válida redirige al login. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export function unauthorized(): Response {
  return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}

/** Envuelve un handler de /api/admin/**: sin sesión válida responde 401 sin ejecutarlo. */
export function withAdmin<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args) => ((await getAdminSession()) ? handler(...args) : unauthorized());
}

/** Atributos de la cookie: `Secure` en cualquier host real (solo se omite en localhost por HTTP). */
export function sessionCookieOptions(request: Request, maxAge = SESSION_TTL_SECONDS) {
  const { protocol, hostname } = new URL(request.url);
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: protocol === "https:" || !isLocal,
    maxAge,
  };
}
