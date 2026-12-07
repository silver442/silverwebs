import { withAdmin } from "@/lib/auth/admin";
import { fail, handleError, ok, readJson, ValidationError } from "@/lib/admin/http";
import { parseModule } from "@/lib/admin/validate";
import { createModule, deleteModule, listAdminModules, updateModule } from "@/lib/db/admin/packages";

/** Los módulos se identifican por `id` en el cuerpo (PATCH) o en `?id=` (DELETE). */
function requireId(value: unknown): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  throw new ValidationError("Falta el id del módulo.");
}

export const GET = withAdmin(async () => {
  try {
    return ok(await listAdminModules());
  } catch (error) {
    return handleError(error, "un módulo");
  }
});

export const POST = withAdmin(async (request: Request) => {
  try {
    const id = await createModule(parseModule(await readJson(request), false));
    return ok({ id }, 201);
  } catch (error) {
    return handleError(error, "un módulo");
  }
});

export const PATCH = withAdmin(async (request: Request) => {
  try {
    const { id, ...fields } = await readJson(request);
    const moduleId = requireId(id);
    const found = await updateModule(moduleId, parseModule(fields, true));
    return found ? ok({ id: moduleId }) : fail(404, "Módulo no encontrado.");
  } catch (error) {
    return handleError(error, "un módulo");
  }
});

export const DELETE = withAdmin(async (request: Request) => {
  try {
    const id = requireId(new URL(request.url).searchParams.get("id"));
    return (await deleteModule(id)) ? ok({ id }) : fail(404, "Módulo no encontrado.");
  } catch (error) {
    return handleError(error, "un módulo");
  }
});
