import type { PackageCategory } from "@/data/packages";
import type { ProjectStatus } from "@/data/portfolio";
import type { NicheId } from "@/data/services";

/** Registros tal como se editan en /admin (incluye inactivos). Compartidos entre API y formularios. */

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  projectType: string;
  statusBadge: ProjectStatus;
  niches: NicheId[];
  stack: string[];
  tags: string[];
  featuredOnHome: boolean;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
}

export type ProjectInput = Omit<AdminProject, "id" | "updatedAt">;

export interface AdminPackage {
  id: string;
  slug: string;
  tier: number;
  name: string;
  category: PackageCategory;
  tagline: string;
  price: number;
  /** "+" cuando el precio es un mínimo. */
  priceSuffix: string;
  /** Precio de la propuesta UI/UX; `null` = incluida. */
  designPrice: number | null;
  deliverySummary: string;
  /** `launch` vacío = entrega en una sola fase. */
  delivery: { launch: string; full: string };
  /** `termMonths` vacío = 2 pagos (anticipo + pago contra entrega). */
  financing: { depositRate: number; termMonths: number[] };
  features: string[];
  includedModules: string[];
  limitNote: string;
  featuredOnHome: boolean;
  popular: boolean;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
}

export type PackageInput = Omit<AdminPackage, "id" | "updatedAt">;

/** Precio de un módulo en un paquete. "Incluido" se define en el paquete, no aquí. */
export type AdminModulePrice = { kind: "price"; amount: number; note?: string } | { kind: "locked"; upgradeTo: string };

export interface AdminModule {
  /** Identificador estable (p. ej. `chat`); lo referencian los paquetes en sus módulos incluidos. */
  id: string;
  name: string;
  description: string;
  category: string;
  /** Por slug de paquete; un paquete ausente = "No disponible". */
  prices: Record<string, AdminModulePrice>;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
}

export type ModuleInput = Omit<AdminModule, "updatedAt">;

export type LeadType = "contact" | "quote";
export type LeadStatus = "nuevo" | "contactado" | "en-negociacion" | "ganado" | "perdido";

export const LEAD_STATUSES: { id: LeadStatus; label: string }[] = [
  { id: "nuevo", label: "Nuevo" },
  { id: "contactado", label: "Contactado" },
  { id: "en-negociacion", label: "En negociación" },
  { id: "ganado", label: "Ganado" },
  { id: "perdido", label: "Perdido" },
];

/** Estados que cuentan como oportunidades abiertas en las métricas. */
export const OPEN_LEAD_STATUSES: LeadStatus[] = ["nuevo", "contactado", "en-negociacion"];

export interface Lead {
  id: string;
  type: LeadType;
  name: string;
  email: string;
  phone: string | null;
  packageSlug: string | null;
  estimatedTotal: number | null;
  payload: Record<string, unknown>;
  status: LeadStatus;
  notes: string;
  createdAt: string;
}

export interface LeadMetrics {
  total: number;
  newLeads: number;
  last30Days: number;
  /** Suma de cotizaciones en estados abiertos. */
  openValue: number;
  wonValue: number;
  byType: Record<LeadType, number>;
  byStatus: Record<LeadStatus, number>;
  /** Cotizaciones por paquete, de mayor a menor. */
  byPackage: { slug: string; count: number; value: number }[];
}

/** "Café La Esquina" → "cafe-la-esquina". */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
