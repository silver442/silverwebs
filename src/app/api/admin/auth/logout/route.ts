import { cookies } from "next/headers";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/admin";

// Cerrar sesión no requiere sesión válida: siempre borra la cookie.
export async function POST(request: Request) {
  (await cookies()).set(SESSION_COOKIE, "", sessionCookieOptions(request, 0));
  return Response.json({ ok: true });
}
