import "server-only";
import type { PackageCategory } from "@/data/packages";
import type { AdminModule, AdminModulePrice, AdminPackage, ModuleInput, PackageInput } from "@/lib/admin/types";
import { nowIso, parseJson } from "@/lib/db/client";
import {
  bit,
  deleteRow,
  insertRow,
  json,
  moveRow,
  nextSortOrder,
  requireDb,
  toColumns,
  updateRow,
  withoutAutoSort,
  type SqlValue,
} from "./sql";

interface PackageRow {
  id: string;
  slug: string;
  tier: number;
  name: string;
  category: string;
  tagline: string;
  price: number;
  price_suffix: string;
  design_price: number | null;
  delivery_summary: string;
  phased_delivery_json: string;
  financing_json: string;
  features_json: string;
  included_modules_json: string;
  limit_note: string;
  featured_on_home: number;
  popular: number;
  sort_order: number;
  is_active: number;
  updated_at: string;
}

interface ModuleRow {
  id: string;
  name: string;
  description: string;
  category: string;
  prices_by_tier_json: string;
  sort_order: number;
  is_active: number;
  updated_at: string;
}

function toAdminPackage(row: PackageRow): AdminPackage {
  const delivery = parseJson<{ launch?: string; full?: string }>(row.phased_delivery_json, {});
  const financing = parseJson<{ depositRate?: number; termMonths?: number[] | null }>(row.financing_json, {});
  return {
    id: row.id,
    slug: row.slug,
    tier: row.tier,
    name: row.name,
    category: row.category as PackageCategory,
    tagline: row.tagline,
    price: row.price,
    priceSuffix: row.price_suffix,
    designPrice: row.design_price,
    deliverySummary: row.delivery_summary,
    delivery: { launch: delivery.launch ?? "", full: delivery.full ?? "" },
    financing: { depositRate: financing.depositRate ?? 0.4, termMonths: financing.termMonths ?? [] },
    features: parseJson<string[]>(row.features_json, []),
    includedModules: parseJson<string[]>(row.included_modules_json, []),
    limitNote: row.limit_note,
    featuredOnHome: row.featured_on_home === 1,
    popular: row.popular === 1,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
    updatedAt: row.updated_at,
  };
}

const packageMap: { [K in keyof PackageInput]: (v: PackageInput[K]) => [string, SqlValue] } = {
  slug: (v) => ["slug", v],
  tier: (v) => ["tier", v],
  name: (v) => ["name", v],
  category: (v) => ["category", v],
  tagline: (v) => ["tagline", v],
  price: (v) => ["price", v],
  priceSuffix: (v) => ["price_suffix", v],
  designPrice: (v) => ["design_price", v],
  deliverySummary: (v) => ["delivery_summary", v],
  // Sin `launch` = entrega en una sola fase.
  delivery: (v) => ["phased_delivery_json", json(v.launch ? v : { full: v.full })],
  // Sin plazos = 2 pagos; la etiqueta del plazo fijo se deriva de la entrega al leer.
  financing: (v) => [
    "financing_json",
    json({ depositRate: v.depositRate, termMonths: v.termMonths.length ? v.termMonths : null }),
  ],
  features: (v) => ["features_json", json(v)],
  includedModules: (v) => ["included_modules_json", json(v)],
  limitNote: (v) => ["limit_note", v],
  featuredOnHome: (v) => ["featured_on_home", bit(v)],
  popular: (v) => ["popular", bit(v)],
  sortOrder: (v) => ["sort_order", v],
  isActive: (v) => ["is_active", bit(v)],
};

export async function listAdminPackages(): Promise<AdminPackage[]> {
  const db = await requireDb();
  const { results } = await db.prepare("SELECT * FROM packages ORDER BY sort_order").all<PackageRow>();
  return results.map(toAdminPackage);
}

export async function createPackage(input: Partial<PackageInput>): Promise<string> {
  const db = await requireDb();
  // Igual que en el seed, el id de un paquete nuevo es su slug inicial.
  const id = input.slug!;
  const sortOrder =
    input.sortOrder === undefined || input.sortOrder < 0 ? await nextSortOrder(db, "packages") : input.sortOrder;
  await insertRow(db, "packages", { id, ...toColumns({ ...input, sortOrder }, packageMap) });
  return id;
}

/**
 * Actualiza un paquete. Si cambia el slug, en la misma transacción renombra sus referencias
 * en los precios de los módulos (clave por paquete y "Requiere subir a…").
 */
export async function updatePackage(id: string, input: Partial<PackageInput>): Promise<boolean> {
  const db = await requireDb();
  const fields = withoutAutoSort(input);

  const current = await db.prepare("SELECT slug FROM packages WHERE id = ?").bind(id).first<{ slug: string }>();
  if (!current) return false;
  const renamed = fields.slug && fields.slug !== current.slug ? fields.slug : null;
  if (!renamed) return updateRow(db, "packages", id, toColumns(fields, packageMap));

  const { results: modules } = await db
    .prepare("SELECT id, prices_by_tier_json FROM quote_modules")
    .all<Pick<ModuleRow, "id" | "prices_by_tier_json">>();
  const entries = Object.entries({ ...toColumns(fields, packageMap), updated_at: nowIso() });
  await db.batch([
    db
      .prepare(`UPDATE packages SET ${entries.map(([column]) => `${column} = ?`).join(", ")} WHERE id = ?`)
      .bind(...entries.map(([, value]) => value), id),
    ...modules.map((m) => {
      const prices = parseJson<Record<string, AdminModulePrice>>(m.prices_by_tier_json, {});
      const next = Object.fromEntries(
        Object.entries(prices).map(([tier, price]) => [
          tier === current.slug ? renamed : tier,
          price.kind === "locked" && price.upgradeTo === current.slug ? { ...price, upgradeTo: renamed } : price,
        ]),
      );
      return db.prepare("UPDATE quote_modules SET prices_by_tier_json = ? WHERE id = ?").bind(json(next), m.id);
    }),
  ]);
  return true;
}

export async function movePackage(id: string, direction: "up" | "down"): Promise<boolean> {
  return moveRow(await requireDb(), "packages", id, direction);
}

export async function deletePackage(id: string): Promise<boolean> {
  return deleteRow(await requireDb(), "packages", id);
}

function toAdminModule(row: ModuleRow): AdminModule {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    prices: parseJson<Record<string, AdminModulePrice>>(row.prices_by_tier_json, {}),
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
    updatedAt: row.updated_at,
  };
}

type ModuleFields = Omit<ModuleInput, "id">;

const moduleMap: { [K in keyof ModuleFields]: (v: ModuleFields[K]) => [string, SqlValue] } = {
  name: (v) => ["name", v],
  description: (v) => ["description", v],
  category: (v) => ["category", v],
  prices: (v) => ["prices_by_tier_json", json(v)],
  sortOrder: (v) => ["sort_order", v],
  isActive: (v) => ["is_active", bit(v)],
};

export async function listAdminModules(): Promise<AdminModule[]> {
  const db = await requireDb();
  const { results } = await db.prepare("SELECT * FROM quote_modules ORDER BY sort_order").all<ModuleRow>();
  return results.map(toAdminModule);
}

export async function createModule(input: Partial<ModuleInput>): Promise<string> {
  const db = await requireDb();
  const { id, ...fields } = input;
  const sortOrder =
    fields.sortOrder === undefined || fields.sortOrder < 0 ? await nextSortOrder(db, "quote_modules") : fields.sortOrder;
  await insertRow(db, "quote_modules", { id: id!, ...toColumns<ModuleFields>({ ...fields, sortOrder }, moduleMap) });
  return id!;
}

/** El id no se edita: lo referencian los paquetes en sus módulos incluidos. */
export async function updateModule(id: string, input: Partial<ModuleInput>): Promise<boolean> {
  const fields: Partial<ModuleFields> = withoutAutoSort({ ...input });
  delete (fields as Partial<ModuleInput>).id;
  return updateRow(await requireDb(), "quote_modules", id, toColumns(fields, moduleMap));
}

export async function deleteModule(id: string): Promise<boolean> {
  return deleteRow(await requireDb(), "quote_modules", id);
}
