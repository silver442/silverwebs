import "server-only";
import {
  LEAD_STATUSES,
  OPEN_LEAD_STATUSES,
  type Lead,
  type LeadMetrics,
  type LeadStatus,
  type LeadType,
} from "@/lib/admin/types";
import { getDb, nowIso, parseJson } from "./client";

export type { Lead, LeadMetrics, LeadStatus, LeadType };

interface LeadRow {
  id: string;
  type: LeadType;
  name: string;
  email: string;
  phone: string | null;
  package_slug: string | null;
  estimated_total: number | null;
  payload_json: string;
  status: string;
  notes: string;
  created_at: string;
}

export interface NewLead {
  type: LeadType;
  name: string;
  email: string;
  phone?: string | null;
  packageSlug?: string | null;
  estimatedTotal?: number | null;
  payload: Record<string, unknown>;
}

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    email: row.email,
    phone: row.phone,
    packageSlug: row.package_slug,
    estimatedTotal: row.estimated_total,
    payload: parseJson<Record<string, unknown>>(row.payload_json, {}),
    status: LEAD_STATUSES.find((s) => s.id === row.status)?.id ?? "nuevo",
    notes: row.notes,
    createdAt: row.created_at,
  };
}

async function requireDb(): Promise<D1Database> {
  const db = await getDb();
  if (!db) throw new Error("D1 no está disponible");
  return db;
}

/**
 * Guarda un lead. Lanza si D1 no está disponible o falla: quien llama decide si el error
 * es crítico (el formulario de contacto lo registra y sigue con el envío del correo).
 */
export async function createLead(lead: NewLead): Promise<string> {
  const db = await requireDb();
  const id = crypto.randomUUID();
  await db
    .prepare(
      `INSERT INTO leads (id, type, name, email, phone, package_slug, estimated_total, payload_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      lead.type,
      lead.name,
      lead.email,
      lead.phone ?? null,
      lead.packageSlug ?? null,
      lead.estimatedTotal ?? null,
      JSON.stringify(lead.payload),
      nowIso(),
    )
    .run();
  return id;
}

export interface LeadFilters {
  type?: LeadType;
  status?: LeadStatus;
  limit?: number;
  offset?: number;
}

/** Leads más recientes primero. Sin D1 devuelve una lista vacía. */
export async function getLeads({ type, status, limit = 50, offset = 0 }: LeadFilters = {}): Promise<Lead[]> {
  const db = await getDb();
  if (!db) return [];

  const where: string[] = [];
  const params: (string | number)[] = [];
  if (type) {
    where.push("type = ?");
    params.push(type);
  }
  if (status) {
    where.push("status = ?");
    params.push(status);
  }

  const { results } = await db
    .prepare(
      `SELECT * FROM leads ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    )
    .bind(...params, Math.min(Math.max(limit, 1), 500), Math.max(offset, 0))
    .all<LeadRow>();
  return results.map(toLead);
}

/** Cambia estado y/o notas internas. Devuelve `false` si el lead no existe. */
export async function updateLead(id: string, changes: { status?: LeadStatus; notes?: string }): Promise<boolean> {
  const entries = Object.entries(changes).filter(([, value]) => value !== undefined);
  if (!entries.length) return true;
  const db = await requireDb();
  const result = await db
    .prepare(`UPDATE leads SET ${entries.map(([key]) => `${key} = ?`).join(", ")} WHERE id = ?`)
    .bind(...entries.map(([, value]) => value as string), id)
    .run();
  return result.meta.changes > 0;
}

export async function deleteLead(id: string): Promise<boolean> {
  const db = await requireDb();
  const result = await db.prepare("DELETE FROM leads WHERE id = ?").bind(id).run();
  return result.meta.changes > 0;
}

const emptyMetrics = (): LeadMetrics => ({
  total: 0,
  newLeads: 0,
  last30Days: 0,
  openValue: 0,
  wonValue: 0,
  byType: { contact: 0, quote: 0 },
  byStatus: Object.fromEntries(LEAD_STATUSES.map((s) => [s.id, 0])) as Record<LeadStatus, number>,
  byPackage: [],
});

/** Resumen para el tablero de /admin. Sin D1 devuelve ceros. */
export async function getLeadMetrics(): Promise<LeadMetrics> {
  const metrics = emptyMetrics();
  const db = await getDb();
  if (!db) return metrics;

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const openList = OPEN_LEAD_STATUSES.map((s) => `'${s}'`).join(", ");
  const [totals, byType, byStatus, byPackage] = await db.batch<Record<string, string | number | null>>([
    db
      .prepare(
        `SELECT COUNT(*) AS total,
                SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS last30,
                SUM(CASE WHEN status = 'nuevo' THEN 1 ELSE 0 END) AS fresh,
                SUM(CASE WHEN type = 'quote' AND status IN (${openList}) THEN COALESCE(estimated_total, 0) ELSE 0 END) AS open_value,
                SUM(CASE WHEN type = 'quote' AND status = 'ganado' THEN COALESCE(estimated_total, 0) ELSE 0 END) AS won_value
         FROM leads`,
      )
      .bind(since),
    db.prepare("SELECT type AS key, COUNT(*) AS n FROM leads GROUP BY type"),
    db.prepare("SELECT status AS key, COUNT(*) AS n FROM leads GROUP BY status"),
    db.prepare(
      `SELECT package_slug AS key, COUNT(*) AS n, SUM(COALESCE(estimated_total, 0)) AS value
       FROM leads WHERE type = 'quote' AND package_slug IS NOT NULL
       GROUP BY package_slug ORDER BY n DESC, value DESC`,
    ),
  ]);

  const row = totals.results[0] ?? {};
  metrics.total = Number(row.total ?? 0);
  metrics.last30Days = Number(row.last30 ?? 0);
  metrics.newLeads = Number(row.fresh ?? 0);
  metrics.openValue = Number(row.open_value ?? 0);
  metrics.wonValue = Number(row.won_value ?? 0);
  for (const r of byType.results) metrics.byType[r.key as LeadType] = Number(r.n);
  for (const r of byStatus.results) {
    const status = LEAD_STATUSES.find((s) => s.id === r.key)?.id;
    if (status) metrics.byStatus[status] += Number(r.n);
  }
  metrics.byPackage = byPackage.results.map((r) => ({
    slug: String(r.key),
    count: Number(r.n),
    value: Number(r.value ?? 0),
  }));
  return metrics;
}
