import "server-only";
import { cache } from "react";
import {
  categories,
  packages as staticPackages,
  type Delivery,
  type Financing,
  type PackageCategory,
  type PackageId,
  type ServicePackage,
} from "@/data/packages";
import {
  quoteModules as staticModules,
  type ModuleId,
  type OptionPrice,
  type QuoteModule,
  type Tier,
} from "@/data/quoteOptions";
import { paymentText, priceLabel } from "@/lib/packageText";
import { getDb, parseJson } from "./client";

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
}

interface QuoteModuleRow {
  id: string;
  name: string;
  description: string;
  category: string;
  prices_by_tier_json: string;
  sort_order: number;
  is_active: number;
}

function toPackage(row: PackageRow): ServicePackage | null {
  const category = categories.find((c) => c.id === row.category)?.id as PackageCategory | undefined;
  const financing = parseJson<Financing | null>(row.financing_json, null);
  if (!category || !financing || typeof financing.depositRate !== "number") return null;

  const delivery = parseJson<Partial<Delivery>>(row.phased_delivery_json, {});
  const full = delivery.full || row.delivery_summary;
  const termMonths = financing.termMonths?.length ? financing.termMonths : null;
  const priceSuffix = row.price_suffix || undefined;
  return {
    id: row.slug as PackageId,
    tier: row.tier,
    category,
    name: row.name,
    tagline: row.tagline,
    price: row.price,
    priceSuffix,
    priceLabel: priceLabel(row.price, priceSuffix),
    featuredOnHome: row.featured_on_home === 1,
    popular: row.popular === 1,
    delivery: { launch: delivery.launch || undefined, full },
    deliverySummary: row.delivery_summary,
    payment: paymentText(financing),
    // Con 2 pagos, el plazo mostrado es el de la entrega (el panel no guarda `fixedTermLabel`).
    financing: termMonths
      ? { depositRate: financing.depositRate, termMonths }
      : { depositRate: financing.depositRate, termMonths, fixedTermLabel: financing.fixedTermLabel || full },
    designPrice:
      row.design_price === null ? { kind: "included" } : { kind: "price", amount: row.design_price },
    features: parseJson<string[]>(row.features_json, []),
    limit: row.limit_note || undefined,
    includedModuleIds: parseJson<ModuleId[]>(row.included_modules_json, []),
  };
}

function toModule(row: QuoteModuleRow): QuoteModule {
  return {
    id: row.id as ModuleId,
    label: row.name,
    prices: parseJson<Partial<Record<Tier, OptionPrice>>>(row.prices_by_tier_json, {}),
  };
}

/**
 * Lee las filas activas de una tabla del catálogo. `null` si D1 no está disponible, si falla
 * la consulta o si no hay filas activas: en ese caso se usan los datos de src/data.
 */
async function loadActive<Row>(table: "packages" | "quote_modules"): Promise<Row[] | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    const { results } = await db
      .prepare(`SELECT * FROM ${table} WHERE is_active = 1 ORDER BY sort_order`)
      .all<Row>();
    return results.length ? results : null;
  } catch (error) {
    console.error(`D1 (${table}):`, error);
    return null;
  }
}

/** Paquetes publicados, en orden de escalera. */
export const getActivePackages = cache(async (): Promise<ServicePackage[]> => {
  const rows = await loadActive<PackageRow>("packages");
  const list = rows?.map(toPackage).filter((pkg) => pkg !== null) ?? [];
  return list.length ? list : staticPackages;
});

/** Paquetes destacados en la sección de Servicios del Home. */
export async function getHomePackages(): Promise<ServicePackage[]> {
  return (await getActivePackages()).filter((pkg) => pkg.featuredOnHome);
}

/** Módulos extra del cotizador. */
export const getQuoteModules = cache(async (): Promise<QuoteModule[]> => {
  const rows = await loadActive<QuoteModuleRow>("quote_modules");
  return rows ? rows.map(toModule) : staticModules;
});
