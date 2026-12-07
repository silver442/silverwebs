import "server-only";
import { getDb, nowIso } from "@/lib/db/client";

export type SqlValue = string | number | null;
export type AdminTable = "projects" | "packages" | "quote_modules";

/** Las escrituras del panel sí necesitan D1: sin binding se lanza un error (→ 500). */
export async function requireDb(): Promise<D1Database> {
  const db = await getDb();
  if (!db) throw new Error("D1 no está disponible");
  return db;
}

export async function nextSortOrder(db: D1Database, table: AdminTable): Promise<number> {
  const row = await db.prepare(`SELECT COALESCE(MAX(sort_order), 0) AS max FROM ${table}`).first<{ max: number }>();
  return (row?.max ?? 0) + 10;
}

export async function insertRow(db: D1Database, table: AdminTable, values: Record<string, SqlValue>) {
  const columns = Object.keys(values);
  await db
    .prepare(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`)
    .bind(...Object.values(values))
    .run();
}

/** Actualiza solo las columnas dadas y `updated_at`. Devuelve `false` si el id no existe. */
export async function updateRow(
  db: D1Database,
  table: AdminTable,
  id: string,
  values: Record<string, SqlValue>,
): Promise<boolean> {
  const entries = Object.entries({ ...values, updated_at: nowIso() });
  const result = await db
    .prepare(`UPDATE ${table} SET ${entries.map(([column]) => `${column} = ?`).join(", ")} WHERE id = ?`)
    .bind(...entries.map(([, value]) => value), id)
    .run();
  return result.meta.changes > 0;
}

export async function deleteRow(db: D1Database, table: AdminTable | "leads", id: string): Promise<boolean> {
  const result = await db.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
  return result.meta.changes > 0;
}

/** Mueve una fila un lugar arriba/abajo y renumera el orden de toda la tabla (10, 20, 30…). */
export async function moveRow(
  db: D1Database,
  table: AdminTable,
  id: string,
  direction: "up" | "down",
): Promise<boolean> {
  const { results } = await db
    .prepare(`SELECT id FROM ${table} ORDER BY sort_order, rowid`)
    .all<{ id: string }>();
  const ids = results.map((r) => r.id);
  const from = ids.indexOf(id);
  if (from === -1) return false;
  const to = direction === "up" ? from - 1 : from + 1;
  if (to < 0 || to >= ids.length) return true;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  await db.batch(
    ids.map((rowId, i) => db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`).bind((i + 1) * 10, rowId)),
  );
  return true;
}

export const bit = (value: boolean) => (value ? 1 : 0);
export const json = (value: unknown) => JSON.stringify(value);

/** Aplica un mapa campo → [columna, valor] a los campos presentes en `input`. */
export function toColumns<T>(
  input: Partial<T>,
  map: { [K in keyof T]: (value: T[K]) => [string, SqlValue] },
): Record<string, SqlValue> {
  return Object.fromEntries(
    (Object.keys(input) as (keyof T)[]).map((key) =>
      (map[key] as (value: unknown) => [string, SqlValue])(input[key]),
    ),
  );
}

/** `sortOrder` negativo = "al final" en altas; en ediciones se ignora. */
export function withoutAutoSort<T extends { sortOrder?: number }>(input: T): T {
  const fields = { ...input };
  if (fields.sortOrder !== undefined && fields.sortOrder < 0) delete fields.sortOrder;
  return fields;
}
