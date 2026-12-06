import type { PackageId } from "@/data/packages";

export type NicheId =
  | "creativos"
  | "salud"
  | "ecommerce"
  | "educacion"
  | "finanzas"
  | "plataformas";

/** Filtro de giro; "todos" no es un giro, solo quita el filtro. */
export type NicheFilter = NicheId | "todos";

export interface Niche {
  id: NicheId;
  title: string;
  /** Subtipos o ejemplos de negocios del giro (también alimentan el buscador). */
  examples: string[];
  /** Qué tipo de web o sistema construimos para ellos. */
  solution: string;
  /** Tres funcionalidades clave recomendadas. */
  features: [string, string, string];
  /** Paquetes sugeridos; el primero es el que usa el botón "Cotizar". */
  recommendedPackages: PackageId[];
  /** Giros cuyos proyectos sirven de referencia mientras este no tenga casos propios. */
  related: NicheId[];
}

export const niches: Niche[] = [
  {
    id: "creativos",
    title: "Portafolios y Creativos",
    examples: ["fotógrafos", "diseñadores", "editores de video", "arquitectos", "profesionistas"],
    solution:
      "Portafolios visuales rápidos y elegantes que muestran tu trabajo en alta calidad y convierten visitas en clientes.",
    features: [
      "Galerías optimizadas en alta resolución",
      "Contacto directo por WhatsApp y redes sociales",
      "Blog o sección de proyectos editable",
    ],
    recommendedPackages: ["basico", "negocio-dinamico"],
    related: ["ecommerce"],
  },
  {
    id: "salud",
    title: "Salud y Bienestar",
    examples: ["dentistas", "psicólogos", "clínicas", "consultorios", "nutriólogos", "estudios fitness"],
    solution:
      "Sitios profesionales que generan confianza y sistemas de citas en línea para llenar tu agenda sin llamadas.",
    features: [
      "Agenda de citas en línea con recordatorios",
      "Panel para actualizar servicios y precios",
      "Pagos o anticipos en línea (Stripe / Mercado Pago)",
    ],
    recommendedPackages: ["autoadministrable", "ecommerce-reservas"],
    related: ["creativos", "ecommerce"],
  },
  {
    id: "ecommerce",
    title: "E-commerce y Comercios",
    examples: ["tiendas en línea", "catálogos", "ferreterías", "boutiques", "restaurantes"],
    solution:
      "Tiendas en línea y catálogos interactivos con carrito, pagos y un panel para administrar tus productos.",
    features: [
      "Catálogo con carrito de compras",
      "Pasarela de pagos integrada",
      "Panel para gestionar productos, precios y pedidos",
    ],
    recommendedPackages: ["ecommerce-reservas"],
    related: ["plataformas"],
  },
  {
    id: "educacion",
    title: "Cursos y Educación",
    examples: ["academias", "maestros", "plataformas de cursos", "talleres"],
    solution:
      "Plataformas de cursos con cuentas de alumnos, contenido protegido y cobro en línea.",
    features: [
      "Login de alumnos y roles (alumno / instructor)",
      "Venta de cursos con pagos en línea",
      "App instalable (PWA) y asistente con IA",
    ],
    recommendedPackages: ["plataforma-avanzada"],
    related: ["plataformas", "finanzas"],
  },
  {
    id: "finanzas",
    title: "Finanzas y Servicios Profesionales",
    examples: ["asesores financieros", "despachos", "contadores", "abogados", "fintech", "consultoras"],
    solution:
      "Sitios corporativos que transmiten seriedad y plataformas seguras para gestionar clientes e información.",
    features: [
      "Panel autoadministrable con SEO avanzado",
      "Portal de clientes con login seguro",
      "Dashboards e integraciones con tus sistemas",
    ],
    recommendedPackages: ["autoadministrable", "plataforma-avanzada"],
    related: ["plataformas"],
  },
  {
    id: "plataformas",
    title: "Plataformas y Sistemas a la Medida",
    examples: ["apps web interactivas", "dashboards", "tiempo real", "sistemas internos", "startups"],
    solution:
      "Software web a la medida: desde apps interactivas en tiempo real hasta sistemas de alto rendimiento en servidor dedicado.",
    features: [
      "Usuarios, roles y datos en tiempo real",
      "Integraciones API complejas",
      "Despliegue en servidor dedicado (VPS)",
    ],
    recommendedPackages: ["plataforma-avanzada", "enterprise"],
    related: ["finanzas"],
  },
];

export const nicheById = Object.fromEntries(niches.map((n) => [n.id, n])) as Record<NicheId, Niche>;

export function parseNiche(value: string | null): NicheFilter {
  return niches.find((n) => n.id === value)?.id ?? "todos";
}
