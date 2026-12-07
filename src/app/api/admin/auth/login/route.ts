import { cookies } from "next/headers";
import { createSessionForCredentials, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/admin";

const FAILED_LOGIN_DELAY_MS = 600;

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.slice(0, 254) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 256) : "";

  const result = await createSessionForCredentials(email, password);
  if ("error" in result) {
    if (result.error === "not-configured") {
      console.error("Panel /admin sin configurar: faltan ADMIN_EMAIL, ADMIN_PASSWORD o ADMIN_SESSION_SECRET (32+ caracteres)");
      return Response.json({ ok: false, error: "El panel no está configurado." }, { status: 503 });
    }
    // Frena los intentos por fuerza bruta.
    await new Promise((resolve) => setTimeout(resolve, FAILED_LOGIN_DELAY_MS));
    return Response.json({ ok: false, error: "Correo o contraseña incorrectos." }, { status: 401 });
  }

  (await cookies()).set(SESSION_COOKIE, result.token, sessionCookieOptions(request));
  return Response.json({ ok: true });
}
