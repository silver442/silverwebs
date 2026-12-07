import { withAdmin } from "@/lib/auth/admin";
import { fail, handleError, ok, readJson } from "@/lib/admin/http";
import { parseLeadUpdate } from "@/lib/admin/validate";
import { deleteLead, updateLead } from "@/lib/db/leads";

type Context = RouteContext<"/api/admin/leads/[id]">;

/** Cambia el estado y/o las notas internas de un lead. */
export const PATCH = withAdmin(async (request: Request, { params }: Context) => {
  try {
    const { id } = await params;
    const found = await updateLead(id, parseLeadUpdate(await readJson(request)));
    return found ? ok({ id }) : fail(404, "Lead no encontrado.");
  } catch (error) {
    return handleError(error, "un lead");
  }
});

export const DELETE = withAdmin(async (_request: Request, { params }: Context) => {
  try {
    const { id } = await params;
    return (await deleteLead(id)) ? ok({ id }) : fail(404, "Lead no encontrado.");
  } catch (error) {
    return handleError(error, "un lead");
  }
});
