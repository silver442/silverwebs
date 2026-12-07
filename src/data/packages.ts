import type { ModuleId, OptionPrice } from "@/data/quoteOptions";

export type PackageId =
  | "basico"
  | "inicial"
  | "presencia-pro"
  | "negocio-dinamico"
  | "autoadministrable"
  | "ecommerce-reservas"
  | "plataforma-avanzada"
  | "enterprise";

export type PackageCategory = "arranque" | "pymes" | "plataformas";

export interface CategoryInfo {
  id: PackageCategory;
  label: string;
  title: string;
  priceRange: string;
  /** Para qué tipo de cliente es el bloque. */
  description: string;
}

export const categories: CategoryInfo[] = [
  {
    id: "arranque",
    label: "Arranque",
    title: "Arranque y Presencia Digital",
    priceRange: "$500–$1,750",
    description:
      "Para emprendedores, profesionistas y negocios que necesitan aparecer en internet rápido, con un sitio profesional y a bajo costo.",
  },
  {
    id: "pymes",
    label: "PyMEs",
    title: "Crecimiento para PyMEs",
    priceRange: "$3,800–$15,000",
    description:
      "Para comercios, catálogos, consultorios y servicios profesionales que quieren vender, recibir citas y administrar su sitio sin depender de nadie.",
  },
  {
    id: "plataformas",
    label: "Plataformas",
    title: "Plataformas y Software a la Medida",
    priceRange: "$25,000+",
    description:
      "Para empresas que necesitan usuarios con roles, app instalable, inteligencia artificial, integraciones complejas o servidor dedicado.",
  },
];

export interface Delivery {
  /** Versión funcional en línea (solo paquetes con entrega por fases). */
  launch?: string;
  /** Entrega completa / desarrollo completo. */
  full: string;
}

export interface Financing {
  depositRate: number;
  /** Plazos de financiamiento en meses; null = 2 pagos (anticipo + pago contra entrega). */
  termMonths: number[] | null;
  fixedTermLabel?: string;
}

export interface ServicePackage {
  id: PackageId;
  tier: number;
  category: PackageCategory;
  name: string;
  /** Resumen de una línea (cotizador). */
  tagline: string;
  price: number;
  /** "+" cuando el precio es un mínimo. */
  priceSuffix?: string;
  priceLabel: string;
  featuredOnHome: boolean;
  popular?: boolean;
  delivery: Delivery;
  deliverySummary: string;
  payment: string;
  financing: Financing;
  /** Precio de la propuesta de diseño UI/UX en este paquete. */
  designPrice: OptionPrice;
  features: string[];
  /** Lo que el paquete no incluye, para dejar claro el límite. */
  limit?: string;
  /** Módulos del cotizador que ya vienen incluidos ($0). */
  includedModuleIds: ModuleId[];
}

export const TERM_NOTE =
  "El plazo elegido define el monto de tus cuotas; los tiempos de entrega se indican en cada paquete.";

// Módulos incluidos, acumulados nivel a nivel ("Todo lo del anterior +").
const INICIAL: ModuleId[] = ["dominio"];
const PRESENCIA_PRO: ModuleId[] = [...INICIAL, "seo", "formulario"];
const NEGOCIO_DINAMICO: ModuleId[] = [...PRESENCIA_PRO, "zoho"];
const AUTOADMINISTRABLE: ModuleId[] = [...NEGOCIO_DINAMICO, "panel", "seoAvanzado"];
const ECOMMERCE: ModuleId[] = [...AUTOADMINISTRABLE, "tienda", "pagos"];
const PLATAFORMA: ModuleId[] = [...ECOMMERCE, "login", "pwa", "chat", "animaciones"];
const ENTERPRISE: ModuleId[] = [...PLATAFORMA, "api"];

const twoPayments = (deliveryLabel: string): Financing => ({
  depositRate: 0.4,
  termMonths: null,
  fixedTermLabel: deliveryLabel,
});

const TWO_PAYMENTS_TEXT = "2 pagos: 40% anticipo / 60% al entregar";

export const packages: ServicePackage[] = [
  {
    id: "basico",
    tier: 1,
    category: "arranque",
    name: "Básico / Portafolio",
    tagline: "Sitio de 1 a 7 secciones con subdominio gratuito",
    price: 500,
    priceLabel: "$500",
    featuredOnHome: false,
    delivery: { full: "2 a 5 días" },
    deliverySummary: "2 a 5 días",
    payment: TWO_PAYMENTS_TEXT,
    financing: twoPayments("2 a 5 días"),
    designPrice: { kind: "price", amount: 400 },
    features: [
      "Sitio multipágina de 1 a 7 vistas o secciones",
      "Enlaces a redes sociales y WhatsApp",
      "Diseño 100% responsivo",
      "Subdominio gratuito",
      "Código en GitHub de tu propiedad",
    ],
    limit: "Sin dominio propio ni SEO técnico.",
    includedModuleIds: [],
  },
  {
    id: "inicial",
    tier: 2,
    category: "arranque",
    name: "Inicial + Dominio",
    tagline: "Hasta 10 secciones con dominio .com y SSL",
    price: 850,
    priceLabel: "$850",
    featuredOnHome: false,
    delivery: { full: "3 a 5 días" },
    deliverySummary: "3 a 5 días",
    payment: TWO_PAYMENTS_TEXT,
    financing: twoPayments("3 a 5 días"),
    designPrice: { kind: "price", amount: 400 },
    features: [
      "Todo lo del Básico",
      "De 1 a 10 páginas o secciones",
      "Dominio .com incluido por 1 año",
      "Certificado SSL (candado de seguridad)",
      "Configuración DNS completa",
    ],
    includedModuleIds: INICIAL,
  },
  {
    id: "presencia-pro",
    tier: 3,
    category: "arranque",
    name: "Presencia Web Pro",
    tagline: "Hasta 20 secciones, SEO técnico, Analytics y formulario",
    price: 1750,
    priceLabel: "$1,750",
    featuredOnHome: false,
    delivery: { full: "5 a 7 días" },
    deliverySummary: "5 a 7 días",
    payment: TWO_PAYMENTS_TEXT,
    financing: twoPayments("5 a 7 días"),
    designPrice: { kind: "price", amount: 600 },
    features: [
      "Todo lo del Inicial + Dominio",
      "De 1 a 15 páginas o secciones (hasta 20)",
      "SEO técnico básico",
      "Google Analytics",
      "Formulario funcional a tu correo con protección anti-spam (Resend + reCAPTCHA)",
    ],
    includedModuleIds: PRESENCIA_PRO,
  },
  {
    id: "negocio-dinamico",
    tier: 4,
    category: "pymes",
    name: "Negocio Dinámico",
    tagline: "Correo corporativo, blog o catálogo editable",
    price: 3800,
    priceLabel: "$3,800",
    featuredOnHome: true,
    delivery: { full: "1 a 2 semanas" },
    deliverySummary: "1 a 2 semanas",
    payment: "20% anticipo y el resto en cuotas de 1 a 2 meses",
    financing: { depositRate: 0.2, termMonths: [1, 2] },
    designPrice: { kind: "price", amount: 800 },
    features: [
      "Todo lo de Presencia Web Pro",
      "Optimización avanzada de imágenes",
      "Correo corporativo profesional (Zoho Mail)",
      "Blog o catálogo simple editable",
      "Dominio .com, SSL, SEO técnico y formulario anti-spam",
    ],
    includedModuleIds: NEGOCIO_DINAMICO,
  },
  {
    id: "autoadministrable",
    tier: 5,
    category: "pymes",
    name: "Autoadministrable",
    tagline: "Panel propio para editar contenidos, precios y productos",
    price: 8000,
    priceLabel: "$8,000",
    featuredOnHome: true,
    popular: true,
    delivery: { full: "~3 semanas" },
    deliverySummary: "~3 semanas",
    payment: "20% anticipo y el resto en cuotas de 1 a 3 meses",
    financing: { depositRate: 0.2, termMonths: [1, 2, 3] },
    designPrice: { kind: "price", amount: 800 },
    features: [
      "Todo lo de Negocio Dinámico",
      "Panel administrativo propio: gestiona contenidos, precios y productos sin depender de soporte",
      "SEO técnico avanzado",
      "Correo corporativo (Zoho Mail) y blog o catálogo editable",
      "Dominio .com, SSL y formulario anti-spam",
    ],
    limit: "Sin cuentas ni login de usuarios finales (solo acceso del dueño para editar contenido).",
    includedModuleIds: AUTOADMINISTRABLE,
  },
  {
    id: "ecommerce-reservas",
    tier: 6,
    category: "pymes",
    name: "E-commerce / Reservas",
    tagline: "Carrito o citas en línea con pasarela de pagos",
    price: 15000,
    priceLabel: "$15,000",
    featuredOnHome: true,
    delivery: { launch: "3 a 4 semanas", full: "~2 meses" },
    deliverySummary: "En línea en 3 a 4 semanas",
    payment: "20% anticipo y el resto en cuotas de 2 a 6 meses",
    financing: { depositRate: 0.2, termMonths: [2, 3, 4, 5, 6] },
    designPrice: { kind: "price", amount: 1500 },
    features: [
      "Todo lo del Autoadministrable",
      "Catálogo interactivo",
      "Carrito de compras o sistema de citas",
      "Pasarela de pagos integrada (Stripe / Mercado Pago)",
      "Notificaciones automáticas",
      "Panel administrativo y SEO técnico avanzado",
    ],
    includedModuleIds: ECOMMERCE,
  },
  {
    id: "plataforma-avanzada",
    tier: 7,
    category: "plataformas",
    name: "Plataforma Avanzada",
    tagline: "Login de usuarios, roles, PWA y asistente con IA",
    price: 25000,
    priceLabel: "$25,000",
    featuredOnHome: false,
    delivery: { launch: "3 a 4 semanas", full: "2 meses" },
    deliverySummary: "En línea en 3 a 4 semanas",
    payment: "20% anticipo y el resto en cuotas de 2 a 6 meses",
    financing: { depositRate: 0.2, termMonths: [2, 3, 4, 5, 6] },
    designPrice: { kind: "price", amount: 1500 },
    features: [
      "Todo lo de E-commerce / Reservas",
      "Inicio de sesión de usuarios (Google / OAuth)",
      "Roles múltiples",
      "Versión instalable tipo app móvil (PWA)",
      "Chat interno o asistente con IA",
    ],
    includedModuleIds: PLATAFORMA,
  },
  {
    id: "enterprise",
    tier: 8,
    category: "plataformas",
    name: "Enterprise / VPS Dedicado",
    tagline: "Sistema a la medida con integraciones y servidor dedicado",
    price: 48000,
    priceSuffix: "+",
    priceLabel: "$48,000+",
    featuredOnHome: false,
    delivery: { launch: "4 a 6 semanas", full: "2 a 3 meses" },
    deliverySummary: "Primera versión en 4 a 6 semanas",
    payment: "25% anticipo y el resto en cuotas de 3 a 12 meses",
    financing: { depositRate: 0.25, termMonths: [3, 4, 6, 9, 12] },
    designPrice: { kind: "included" },
    features: [
      "Todo lo de Plataforma Avanzada",
      "Sistema web a la medida de alto rendimiento",
      "Integraciones API complejas (CRM, ERP, servicios externos)",
      "Despliegue en servidor privado dedicado (VPS)",
      "Propuesta de diseño UI/UX incluida",
    ],
    includedModuleIds: ENTERPRISE,
  },
];

export const packageById = Object.fromEntries(packages.map((pkg) => [pkg.id, pkg])) as Record<
  PackageId,
  ServicePackage
>;

export const packageOrder: PackageId[] = packages.map((pkg) => pkg.id);

/** Paquetes que se muestran en la sección de Servicios del Home. */
export const homePackages = packages.filter((pkg) => pkg.featuredOnHome);

/** Agrupa una lista de paquetes por categoría, en el orden de `categories`. */
export function groupByCategory(list: ServicePackage[]) {
  return categories.map((category) => ({
    ...category,
    packages: list.filter((pkg) => pkg.category === category.id),
  }));
}

export const packagesByCategory = groupByCategory(packages);

export function categoryOf(pkg: Pick<ServicePackage, "category">): CategoryInfo {
  return categories.find((c) => c.id === pkg.category)!;
}

export const maintenanceFee = {
  name: "Mantenimiento, Ajustes y Actualizaciones",
  price: 200,
  unit: "hora",
  description:
    "Cuota fija para cambios de contenido, ajustes puntuales o actualizaciones posteriores a la entrega. Sin contratos ni mensualidades obligatorias: pagas solo cuando lo necesitas.",
};
