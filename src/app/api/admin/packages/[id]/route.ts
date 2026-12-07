import { withAdmin } from "@/lib/auth/admin";
import { fail, handleError, ok, readJson } from "@/lib/admin/http";
import { parsePackage } from "@/lib/admin/validate";
import { deletePackage, movePackage, updatePackage } from "@/lib/db/admin/packages";

type Context = RouteContext<"/api/admin/packages/[id]">;

/** Edición parcial (toggles o formulario completo) o `{ "move": "up" | "down" }` para reordenar. */
export const PATCH = withAdmin(async (request: Request, { params }: Context) => {
  try {
    const { id } = await params;
    const body = await readJson(request);
    const found =
      body.move === "up" || body.move === "down"
        ? await movePackage(id, body.move)
        : await updatePackage(id, parsePackage(body, true));
    return found ? ok({ id }) : fail(404, "Paquete no encontrado.");
  } catch (error) {
    return handleError(error, "un paquete");
  }
});

export const DELETE = withAdmin(async (_request: Request, { params }: Context) => {
  try {
    const { id } = await params;
    return (await deletePackage(id)) ? ok({ id }) : fail(404, "Paquete no encontrado.");
  } catch (error) {
    return handleError(error, "un paquete");
  }
});
