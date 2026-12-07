import { withAdmin } from "@/lib/auth/admin";
import { handleError, ok, readJson } from "@/lib/admin/http";
import { parsePackage } from "@/lib/admin/validate";
import { createPackage, listAdminPackages } from "@/lib/db/admin/packages";

export const GET = withAdmin(async () => {
  try {
    return ok(await listAdminPackages());
  } catch (error) {
    return handleError(error, "un paquete");
  }
});

export const POST = withAdmin(async (request: Request) => {
  try {
    const id = await createPackage(parsePackage(await readJson(request), false));
    return ok({ id }, 201);
  } catch (error) {
    return handleError(error, "un paquete");
  }
});
