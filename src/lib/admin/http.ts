import "server-only";

/** Error de validación de datos enviados al panel; se responde como 400. */
export class ValidationError extends Error {}

export function ok<T>(data: T, status = 200): Response {
  return Response.json({ ok: true, data }, { status });
}

export function fail(status: number, error: string): Response {
  return Response.json({ ok: false, error }, { status });
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // Se responde abajo como 400.
  }
  throw new ValidationError("El cuerpo debe ser un objeto JSON.");
}

/** Traduce errores conocidos (validación, slug duplicado) a respuestas; el resto, 500. */
export function handleError(error: unknown, entity: string): Response {
  if (error instanceof ValidationError) return fail(400, error.message);
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("UNIQUE constraint failed")) {
    return fail(409, `Ya existe ${entity} con ese slug o id.`);
  }
  console.error(`Admin (${entity}):`, error);
  return fail(500, "Error interno del servidor.");
}
