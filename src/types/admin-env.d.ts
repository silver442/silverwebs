// Variables del panel /admin. Son secretos opcionales (si falta alguno, el login queda
// deshabilitado), por eso no están en wrangler.jsonc y `npm run cf-typegen` no las genera.
// Producción: `npx wrangler secret put ADMIN_PASSWORD` (igual para las otras dos).
// Local: defínelas en `.dev.vars` (preview de Wrangler) o en `.env.local` (`next dev`).
interface CloudflareEnv {
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  /** Cadena aleatoria larga (p. ej. `openssl rand -base64 48`) para firmar la cookie de sesión. */
  ADMIN_SESSION_SECRET?: string;
}

declare namespace NodeJS {
  interface ProcessEnv {
    ADMIN_EMAIL?: string;
    ADMIN_PASSWORD?: string;
    ADMIN_SESSION_SECRET?: string;
  }
}
