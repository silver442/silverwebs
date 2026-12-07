import { withAdmin } from "@/lib/auth/admin";
import { handleError, ok, readJson } from "@/lib/admin/http";
import { parseProject } from "@/lib/admin/validate";
import { createProject, listAdminProjects } from "@/lib/db/admin/projects";

export const GET = withAdmin(async () => {
  try {
    return ok(await listAdminProjects());
  } catch (error) {
    return handleError(error, "un proyecto");
  }
});

export const POST = withAdmin(async (request: Request) => {
  try {
    const id = await createProject(parseProject(await readJson(request), false));
    return ok({ id }, 201);
  } catch (error) {
    return handleError(error, "un proyecto");
  }
});
