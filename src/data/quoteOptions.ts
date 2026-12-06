import { packageById, packageOrder, type PackageId } from "@/data/packages";

export type Tier = PackageId;
export type Frequency = "semanal" | "quincenal" | "mensual";

export type OptionPrice =
  | { kind: "price"; amount: number; note?: string }
  | { kind: "included" }
  /** Disponible solo subiendo de paquete (se muestra botón para cambiar a `upgradeTo`). */
  | { kind: "locked"; upgradeTo: Tier }
  | { kind: "unavailable" };

/** Valores antiguos de `?plan=` que siguen funcionando. */
export const legacyTiers: Record<string, Tier> = {
  profesional: "autoadministrable",
  negocio: "ecommerce-reservas",
  medio: "ecommerce-reservas",
  avanzado: "enterprise",
};

export function parseTier(value: unknown): Tier | undefined {
  if (typeof value !== "string") return undefined;
  return packageOrder.find((id) => id === value) ?? legacyTiers[value];
}

export function hasPhasedDelivery(tier: Tier): boolean {
  return Boolean(packageById[tier].delivery.launch);
}

/** Líneas "etiqueta: valor" de los tiempos de entrega, para correo y WhatsApp. */
export function deliveryLines(tier: Tier): [string, string][] {
  const { launch, full } = packageById[tier].delivery;
  return launch
    ? [
        ["Entrega funcional", launch],
        ["Desarrollo completo", full],
      ]
    : [["Entrega completa", full]];
}

export const PHASED_DELIVERY_NOTE =
  "En los paquetes E-commerce / Reservas, Plataforma Avanzada y Enterprise trabajamos por fases: en las primeras semanas verás tu plataforma operando en línea mientras continuamos construyendo y puliendo el panel de administración, pasarela de pagos y módulos internos hasta completar el proyecto. La transferencia total del repositorio en GitHub y control del dominio se entrega al liquidar el 100% del plan de financiamiento.";

export const frequencies: Record<
  Frequency,
  { label: string; periodLabel: string; perMonth: number }
> = {
  semanal: { label: "Semanal", periodLabel: "Semana", perMonth: 4 },
  quincenal: { label: "Quincenal", periodLabel: "Quincena", perMonth: 2 },
  mensual: { label: "Mensual", periodLabel: "Mes", perMonth: 1 },
};

export type ModuleId =
  | "dominio"
  | "seo"
  | "formulario"
  | "zoho"
  | "panel"
  | "seoAvanzado"
  | "tienda"
  | "pagos"
  | "login"
  | "pwa"
  | "chat"
  | "api"
  | "animaciones"
  | "multilenguaje"
  | "cfdi";

export interface QuoteModule {
  id: ModuleId;
  label: string;
  /**
   * Precio en los paquetes que no lo incluyen. Si el paquete lo lista en `includedModuleIds`
   * es "Incluido ($0)"; si no aparece aquí, "No disponible".
   */
  prices: Partial<Record<Tier, OptionPrice>>;
}

const locked = (upgradeTo: Tier) => ({ kind: "locked", upgradeTo }) as const;
const price = (amount: number, note?: string) =>
  ({ kind: "price", amount, note }) as const;

/** El mismo precio en varios paquetes. */
function same(tiers: Tier[], value: OptionPrice): Partial<Record<Tier, OptionPrice>> {
  return Object.fromEntries(tiers.map((t) => [t, value]));
}

export const quoteModules: QuoteModule[] = [
  {
    id: "dominio",
    label: "Dominio .com por 1 año + SSL y DNS",
    prices: { basico: price(350) },
  },
  {
    id: "seo",
    label: "SEO técnico básico + Google Analytics",
    prices: same(["basico", "inicial"], price(500)),
  },
  {
    id: "formulario",
    label: "Formulario a correo (Resend + reCAPTCHA)",
    prices: same(["basico", "inicial"], price(400)),
  },
  {
    id: "zoho",
    label: "Correo corporativo (Zoho Mail)",
    prices: { basico: locked("inicial"), ...same(["inicial", "presencia-pro"], price(300)) },
  },
  {
    id: "panel",
    label: "Panel autoadministrable",
    prices: same(
      ["basico", "inicial", "presencia-pro", "negocio-dinamico"],
      locked("autoadministrable"),
    ),
  },
  {
    id: "seoAvanzado",
    label: "SEO técnico avanzado",
    prices: same(["presencia-pro", "negocio-dinamico"], price(1500)),
  },
  {
    id: "tienda",
    label: "Carrito de compras o sistema de citas",
    prices: same(
      ["basico", "inicial", "presencia-pro", "negocio-dinamico", "autoadministrable"],
      locked("ecommerce-reservas"),
    ),
  },
  {
    id: "pagos",
    label: "Pasarela de pagos (Stripe / Mercado Pago)",
    prices: same(
      ["basico", "inicial", "presencia-pro", "negocio-dinamico", "autoadministrable"],
      price(600, "Link de pago externo"),
    ),
  },
  {
    id: "login",
    label: "Login de usuarios (Google / OAuth) y roles",
    prices: same(
      [
        "basico",
        "inicial",
        "presencia-pro",
        "negocio-dinamico",
        "autoadministrable",
        "ecommerce-reservas",
      ],
      locked("plataforma-avanzada"),
    ),
  },
  {
    id: "pwa",
    label: "App web instalable (PWA)",
    prices: same(["autoadministrable", "ecommerce-reservas"], price(3000)),
  },
  {
    id: "chat",
    label: "Chat / Asistente con IA",
    prices: {
      ...same(["basico", "inicial", "presencia-pro"], price(600)),
      ...same(["negocio-dinamico", "autoadministrable"], price(1500)),
      "ecommerce-reservas": price(2500),
    },
  },
  {
    id: "api",
    label: "Integraciones API / Servidor dedicado (VPS)",
    prices: { "ecommerce-reservas": price(2500), "plataforma-avanzada": price(3500) },
  },
  {
    id: "animaciones",
    label: "Animaciones e interactividad avanzada",
    prices: {
      ...same(["basico", "inicial"], price(300)),
      ...same(["presencia-pro", "negocio-dinamico"], price(500)),
      ...same(["autoadministrable", "ecommerce-reservas"], price(800)),
    },
  },
  {
    id: "multilenguaje",
    label: "Multilenguaje (ES/EN)",
    prices: {
      ...same(["basico", "inicial"], price(400)),
      ...same(["presencia-pro", "negocio-dinamico"], price(800)),
      ...same(["autoadministrable", "ecommerce-reservas"], price(1500)),
      ...same(["plataforma-avanzada", "enterprise"], price(2500)),
    },
  },
  {
    id: "cfdi",
    label: "Facturación automática (SAT CFDI 4.0)",
    prices: {
      "ecommerce-reservas": price(4500),
      ...same(["plataforma-avanzada", "enterprise"], price(5500)),
    },
  },
];

/** Precio de un módulo en el paquete elegido: incluido según el paquete o el de la matriz. */
export function modulePrice(tier: Tier, module: QuoteModule): OptionPrice {
  if (packageById[tier].includedModuleIds.includes(module.id)) return { kind: "included" };
  return module.prices[tier] ?? { kind: "unavailable" };
}
