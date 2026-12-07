import { withAdmin } from "@/lib/auth/admin";
import { handleError, ok } from "@/lib/admin/http";
import { LEAD_STATUSES } from "@/lib/admin/types";
import { getLeadMetrics, getLeads } from "@/lib/db/leads";

/** Leads recientes (filtrables con `?status=` y `?type=`) y métricas del tablero. */
export const GET = withAdmin(async (request: Request) => {
  try {
    const params = new URL(request.url).searchParams;
    const status = LEAD_STATUSES.find((s) => s.id === params.get("status"))?.id;
    const type = params.get("type") === "contact" || params.get("type") === "quote" ? params.get("type") : null;
    const [leads, metrics] = await Promise.all([
      getLeads({ status, type: (type ?? undefined) as "contact" | "quote" | undefined, limit: 200 }),
      getLeadMetrics(),
    ]);
    return ok({ leads, metrics });
  } catch (error) {
    return handleError(error, "un lead");
  }
});
