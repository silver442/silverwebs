import { withAdmin } from "@/lib/auth/admin";
import { fail, handleError, ok, readJson } from "@/lib/admin/http";
import { parseProject } from "@/lib/admin/validate";
import { deleteProject, moveProject, updateProject } from "@/lib/db/admin/projects";

type Context = RouteContext<"/api/admin/projects/[id]">;

/** Edición parcial (toggles o formulario completo) o `{ "move": "up" | "down" }` para reordenar. */
export const PATCH = withAdmin(async (request: Request, { params }: Context) => {
  try {
    const { id } = await params;
    const body = await readJson(request);
    const found =
      body.move === "up" || body.move === "down"
        ? await moveProject(id, body.move)
        : await updateProject(id, parseProject(body, true));
    return found ? ok({ id }) : fail(404, "Proyecto no encontrado.");
  } catch (error) {
    return handleError(error, "un proyecto");
  }
});

export const DELETE = withAdmin(async (_request: Request, { params }: Context) => {
  try {
    const { id } = await params;
    return (await deleteProject(id)) ? ok({ id }) : fail(404, "Proyecto no encontrado.");
  } catch (error) {
    return handleError(error, "un proyecto");
  }
});
