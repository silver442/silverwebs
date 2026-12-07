import type { Metadata } from "next";
import { LeadsBoard } from "@/components/admin/LeadsBoard";
import { BarList, MetricCard } from "@/components/admin/Metrics";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/admin/types";
import { requireAdminPage } from "@/lib/auth/admin";
import { listAdminPackages } from "@/lib/db/admin/packages";
import { getLeadMetrics, getLeads } from "@/lib/db/leads";
import { formatMXN } from "@/lib/format";

export const metadata: Metadata = { title: "Resumen y Leads" };

const statusColors: Record<LeadStatus, string> = {
  nuevo: "bg-peach",
  contactado: "bg-neon-blue",
  "en-negociacion": "bg-glow",
  ganado: "bg-emerald-400",
  perdido: "bg-slate-500",
};

export default async function AdminHomePage() {
  await requireAdminPage();
  const [metrics, leads, packages] = await Promise.all([
    getLeadMetrics(),
    getLeads({ limit: 500 }),
    listAdminPackages(),
  ]);
  const packageNames = Object.fromEntries(packages.map((p) => [p.slug, p.name]));
  const top = metrics.byPackage[0];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-white">Resumen y Leads</h1>
        <p className="mt-1 text-sm text-slate-400">Contactos y cotizaciones recibidos desde el sitio.</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          label="Total de leads"
          value={String(metrics.total)}
          detail={`${metrics.last30Days} en los últimos 30 días`}
        />
        <MetricCard label="Nuevos sin atender" value={String(metrics.newLeads)} accent={metrics.newLeads > 0} />
        <MetricCard label="Cotizaciones activas" value={formatMXN(metrics.openValue)} detail="Nuevo + contactado + en negociación" />
        <MetricCard label="Valor ganado" value={formatMXN(metrics.wonValue)} />
        <MetricCard
          label="Paquete más cotizado"
          compact
          value={top ? (packageNames[top.slug] ?? top.slug) : "—"}
          detail={top ? `${top.count} ${top.count === 1 ? "cotización" : "cotizaciones"}` : "Sin cotizaciones"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarList
          title="Leads por estado"
          empty="Aún no hay leads."
          items={LEAD_STATUSES.map((s) => ({
            label: s.label,
            value: metrics.byStatus[s.id],
            color: statusColors[s.id],
          }))}
        />
        <BarList
          title="Cotizaciones por paquete"
          empty="Aún no hay cotizaciones."
          items={metrics.byPackage.slice(0, 8).map((p) => ({
            label: packageNames[p.slug] ?? p.slug,
            value: p.count,
            display: `${p.count} · ${formatMXN(p.value)}`,
          }))}
        />
      </div>

      <LeadsBoard leads={leads} packageNames={packageNames} />
    </div>
  );
}
