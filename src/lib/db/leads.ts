import "server-only";
import { getDb, nowIso, parseJson } from "./client";

export type LeadType = "contact" | "quote";
export type LeadStatus = "nuevo" | "contactado" | "en-negociacion" | "ganado" | "perdido";

export const LEAD_STATUSES: LeadStatus[] = [
  "nuevo",
  "contactado",
  "en-negociacion",
  "ganado",
  "perdido",
];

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

export interface Lead {
  id: string;
  type: LeadType;
  name: string;
  email: string;
  phone: string | null;
  packageSlug: string | null;
  estimatedTotal: number | null;
  payload: Record<string, unknown>;
  status: string;
  notes: string;
  createdAt: string;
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
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

/**
 * Guarda un lead. Lanza si D1 no está disponible o falla: quien llama decide si el error
 * es crítico (el formulario de contacto lo registra y sigue con el envío del correo).
 */
export async function createLead(lead: NewLead): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("D1 no está disponible");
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
  status?: string;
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
    .bind(...params, Math.min(Math.max(limit, 1), 200), Math.max(offset, 0))
    .all<LeadRow>();
  return results.map(toLead);
}

export interface LeadMetrics {
  total: number;
  last30Days: number;
  byType: Record<LeadType, number>;
  byStatus: Record<string, number>;
  /** Suma de los totales estimados de las cotizaciones. */
  quotedTotal: number;
}

const emptyMetrics = (): LeadMetrics => ({
  total: 0,
  last30Days: 0,
  byType: { contact: 0, quote: 0 },
  byStatus: Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])),
  quotedTotal: 0,
});

/** Resumen para el tablero de /admin. Sin D1 devuelve ceros. */
export async function getLeadMetrics(): Promise<LeadMetrics> {
  const metrics = emptyMetrics();
  const db = await getDb();
  if (!db) return metrics;

  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [totals, byType, byStatus] = await db.batch<Record<string, string | number | null>>([
    db
      .prepare(
        `SELECT COUNT(*) AS total,
                SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS last30,
                SUM(CASE WHEN type = 'quote' THEN COALESCE(estimated_total, 0) ELSE 0 END) AS quoted
         FROM leads`,
      )
      .bind(since),
    db.prepare("SELECT type AS key, COUNT(*) AS n FROM leads GROUP BY type"),
    db.prepare("SELECT status AS key, COUNT(*) AS n FROM leads GROUP BY status"),
  ]);

  const row = totals.results[0] ?? {};
  metrics.total = Number(row.total ?? 0);
  metrics.last30Days = Number(row.last30 ?? 0);
  metrics.quotedTotal = Number(row.quoted ?? 0);
  for (const r of byType.results) metrics.byType[r.key as LeadType] = Number(r.n);
  for (const r of byStatus.results) metrics.byStatus[String(r.key)] = Number(r.n);
  return metrics;
}
