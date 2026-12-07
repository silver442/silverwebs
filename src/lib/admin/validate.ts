import "server-only";
import { categories } from "@/data/packages";
import { niches } from "@/data/services";
import { ValidationError } from "@/lib/admin/http";
import {
  LEAD_STATUSES,
  slugify,
  type AdminModulePrice,
  type LeadStatus,
  type ModuleInput,
  type PackageInput,
  type ProjectInput,
} from "@/lib/admin/types";

/**
 * Validadores de lo que envía el panel. `partial: true` (PATCH) valida solo los campos
 * presentes; en alta se valida el objeto completo y se aplican valores por defecto.
 */

type Specs<T> = { [K in keyof T]-?: (value: unknown) => T[K] };

function parse<T>(specs: Specs<T>, body: Record<string, unknown>, partial: boolean): Partial<T> {
  const out: Partial<T> = {};
  for (const key of Object.keys(specs) as (keyof T & string)[]) {
    if (partial && !(key in body)) continue;
    out[key] = specs[key](body[key]);
  }
  if (partial && Object.keys(out).length === 0) throw new ValidationError("No hay campos para actualizar.");
  return out;
}

const fail = (field: string, message: string): never => {
  throw new ValidationError(`${field}: ${message}`);
};

function str(field: string, max: number, { required = false } = {}) {
  return (value: unknown): string => {
    if (value === undefined || value === null) value = "";
    if (typeof value !== "string") return fail(field, "debe ser texto.");
    const trimmed = value.trim();
    if (required && !trimmed) return fail(field, "es obligatorio.");
    if (trimmed.length > max) return fail(field, `máximo ${max} caracteres.`);
    return trimmed;
  };
}

function int(field: string, min: number, max: number, fallback?: number) {
  return (value: unknown): number => {
    if ((value === undefined || value === null || value === "") && fallback !== undefined) return fallback;
    const n = typeof value === "string" ? Number(value) : value;
    if (typeof n !== "number" || !Number.isInteger(n)) return fail(field, "debe ser un número entero.");
    if (n < min || n > max) return fail(field, `debe estar entre ${min} y ${max}.`);
    return n;
  };
}

function bool(field: string, fallback: boolean) {
  return (value: unknown): boolean => {
    if (value === undefined) return fallback;
    if (typeof value !== "boolean") return fail(field, "debe ser verdadero o falso.");
    return value;
  };
}

function strList(field: string, maxItems: number, maxLength: number) {
  return (value: unknown): string[] => {
    if (value === undefined || value === null) return [];
    if (!Array.isArray(value)) return fail(field, "debe ser una lista.");
    const items = value.map((v) => (typeof v === "string" ? v.trim() : fail(field, "solo admite texto.")));
    const clean = [...new Set(items.filter(Boolean))];
    if (clean.length > maxItems) return fail(field, `máximo ${maxItems} elementos.`);
    if (clean.some((v) => v.length > maxLength)) return fail(field, `cada elemento admite máximo ${maxLength} caracteres.`);
    return clean;
  };
}

function oneOf<T extends string>(field: string, allowed: readonly T[], fallback?: T) {
  return (value: unknown): T => {
    if ((value === undefined || value === "") && fallback !== undefined) return fallback;
    return allowed.find((a) => a === value) ?? fail(field, `valor no válido (${allowed.join(", ")}).`);
  };
}

function url(field: string, { allowRelative = false } = {}) {
  return (value: unknown): string => {
    const v = str(field, 500)(value);
    if (!v) return "";
    if (allowRelative && v.startsWith("/") && !v.startsWith("//")) return v;
    try {
      const parsed = new URL(v);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") return v;
    } catch {
      // Se rechaza abajo.
    }
    return fail(field, "debe ser una URL http(s) válida.");
  };
}

function slug(field: string) {
  return (value: unknown): string => {
    const v = str(field, 80)(value);
    if (v && slugify(v) !== v) return fail(field, "solo minúsculas, números y guiones.");
    return v;
  };
}

const nicheIds = niches.map((n) => n.id);

export function parseProject(body: Record<string, unknown>, partial: boolean): Partial<ProjectInput> {
  const input = parse<ProjectInput>(
    {
      slug: slug("slug"),
      title: str("Título", 120, { required: true }),
      description: str("Descripción", 600),
      url: url("URL del proyecto"),
      imageUrl: url("Imagen", { allowRelative: true }),
      projectType: str("Tipo", 80),
      statusBadge: oneOf("Estado", ["Proyecto en vivo", "Demo interactiva"] as const, "Proyecto en vivo"),
      niches: (value) => {
        const list = strList("Giros", nicheIds.length, 40)(value);
        const unknown = list.filter((id) => !nicheIds.some((n) => n === id));
        if (unknown.length) fail("Giros", `no existen: ${unknown.join(", ")}.`);
        return list as ProjectInput["niches"];
      },
      stack: strList("Stack", 20, 40),
      tags: strList("Etiquetas", 40, 40),
      featuredOnHome: bool("Mostrar en Home", true),
      sortOrder: int("Orden", 0, 100000, -1),
      isActive: bool("Activo", true),
    },
    body,
    partial,
  );
  // En alta, el slug se genera del título si viene vacío.
  if (!partial && !input.slug) input.slug = slugify(input.title ?? "");
  if (!partial && !input.slug) fail("slug", "no se pudo generar a partir del título.");
  if (partial && "slug" in input && !input.slug) fail("slug", "es obligatorio.");
  return input;
}

const categoryIds = categories.map((c) => c.id);

export function parsePackage(body: Record<string, unknown>, partial: boolean): Partial<PackageInput> {
  const input = parse<PackageInput>(
    {
      slug: (value) => slug("slug")(value) || fail("slug", "es obligatorio."),
      tier: int("Nivel", 1, 99),
      name: str("Nombre", 120, { required: true }),
      category: oneOf("Categoría", categoryIds),
      tagline: str("Tagline", 200),
      price: int("Precio", 0, 10_000_000),
      priceSuffix: (value) => {
        const v = str("Sufijo de precio", 3)(value);
        return v === "" || v === "+" ? v : fail("Sufijo de precio", 'solo vacío o "+".');
      },
      designPrice: (value) =>
        value === null || value === "" ? null : int("Precio de diseño", 0, 10_000_000)(value),
      deliverySummary: str("Resumen de entrega", 120, { required: true }),
      delivery: (value) => {
        const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
        return {
          launch: str("Versión funcional", 80)(raw.launch),
          full: str("Entrega completa", 80, { required: true })(raw.full),
        };
      },
      financing: (value) => {
        const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
        const rate = typeof raw.depositRate === "number" ? raw.depositRate : NaN;
        if (!(rate > 0 && rate < 1)) fail("Anticipo", "debe estar entre 1% y 99%.");
        const months = Array.isArray(raw.termMonths) ? raw.termMonths : [];
        if (months.some((m) => !Number.isInteger(m) || m < 1 || m > 36)) {
          fail("Plazos", "cada plazo debe ser un entero de 1 a 36 meses.");
        }
        const termMonths = [...new Set(months as number[])].sort((a, b) => a - b);
        return { depositRate: Math.round(rate * 100) / 100, termMonths };
      },
      features: strList("Beneficios", 20, 200),
      includedModules: strList("Módulos incluidos", 50, 40),
      limitNote: str("Nota de límite", 300),
      featuredOnHome: bool("Destacado en Home", false),
      popular: bool("Más popular", false),
      sortOrder: int("Orden", 0, 100000, -1),
      isActive: bool("Activo", true),
    },
    body,
    partial,
  );
  return input;
}

function parsePrices(value: unknown): Record<string, AdminModulePrice> {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) return fail("Precios", "formato no válido.");
  const out: Record<string, AdminModulePrice> = {};
  for (const [tier, raw] of Object.entries(value as Record<string, unknown>)) {
    if (slugify(tier) !== tier) fail("Precios", `paquete no válido: ${tier}.`);
    const price = (raw ?? {}) as Record<string, unknown>;
    if (price.kind === "price") {
      const amount = int(`Precio (${tier})`, 0, 10_000_000)(price.amount);
      const note = str(`Nota (${tier})`, 80)(price.note);
      out[tier] = note ? { kind: "price", amount, note } : { kind: "price", amount };
    } else if (price.kind === "locked") {
      const upgradeTo = slug(`Subir a (${tier})`)(price.upgradeTo);
      if (!upgradeTo) fail(`Subir a (${tier})`, "elige el paquete requerido.");
      out[tier] = { kind: "locked", upgradeTo };
    } else {
      fail("Precios", `tipo no válido en ${tier}.`);
    }
  }
  return out;
}

export function parseModule(body: Record<string, unknown>, partial: boolean): Partial<ModuleInput> {
  const input = parse<ModuleInput>(
    {
      id: (value) => {
        const v = str("Id", 40, { required: true })(value);
        // Los ids existentes usan camelCase (p. ej. `seoAvanzado`).
        return /^[a-zA-Z][a-zA-Z0-9-]*$/.test(v) ? v : fail("Id", "solo letras, números y guiones.");
      },
      name: str("Nombre", 160, { required: true }),
      description: str("Descripción", 500),
      category: str("Categoría", 60),
      prices: parsePrices,
      sortOrder: int("Orden", 0, 100000, -1),
      isActive: bool("Activo", true),
    },
    body,
    partial,
  );
  return input;
}

export function parseLeadUpdate(body: Record<string, unknown>): { status?: LeadStatus; notes?: string } {
  return parse<{ status: LeadStatus; notes: string }>(
    {
      status: oneOf("Estado", LEAD_STATUSES.map((s) => s.id)),
      notes: str("Notas", 5000),
    },
    body,
    true,
  );
}
