import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Clock,
  CreditCard,
  Globe,
  Info,
  Megaphone,
  MinusCircle,
  Monitor,
  Server,
  Settings,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";
import { categoryOf, TERM_NOTE, type PackageId, type ServicePackage } from "@/data/packages";
import { PackageFeatures } from "@/components/PackageFeatures";
import { buttonStyles } from "@/components/ui/styles";

const packageIcons: Record<PackageId, LucideIcon> = {
  basico: Monitor,
  inicial: Globe,
  "presencia-pro": Megaphone,
  "negocio-dinamico": Briefcase,
  autoadministrable: Settings,
  "ecommerce-reservas": ShoppingCart,
  "plataforma-avanzada": Bot,
  enterprise: Server,
};

/** `compact`: versión densa para el catálogo, para que la primera fila quepa arriba del doblez. */
export function PackageCard({ pkg, compact = false }: { pkg: ServicePackage; compact?: boolean }) {
  const Icon = packageIcons[pkg.id] ?? Monitor;
  const limitNote = pkg.limit && (
    <p className="mt-4 flex gap-2 text-xs text-slate-500">
      <MinusCircle className="mt-px size-3.5 shrink-0" />
      {pkg.limit}
    </p>
  );
  return (
    <article
      className={`glass-card relative flex h-full flex-col justify-between rounded-2xl ${compact ? "p-5" : "p-6 lg:p-7"} ${
        pkg.popular ? "glow-ring" : ""
      }`}
    >
      {pkg.popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-peach px-3 py-1 text-xs font-bold text-obsidian shadow-lg shadow-peach/30">
          Más popular
        </span>
      )}
      <div>
        <div className="flex gap-4">
          <span className={`${compact ? "hidden" : "flex"} size-11 shrink-0 items-center justify-center rounded-xl border border-glow/30 bg-glow/10`}>
            <Icon className="size-5 text-glow" />
          </span>
          <div>
            <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-peach/80">
              <span className="rounded-full bg-glow/10 px-2 py-0.5 text-[0.65rem] tracking-wider text-[#8fb8ff] ring-1 ring-glow/30">
                {categoryOf(pkg).label}
              </span>
              Nivel {pkg.tier}
            </p>
            <h3 className={`${compact ? "mt-1 text-base" : "mt-1.5 text-lg"} font-bold leading-snug text-white`}>{pkg.name}</h3>
          </div>
        </div>
        <p className={compact ? "mt-3" : "mt-6"}>
          {!pkg.priceSuffix && <span className="text-xs text-slate-400">Desde </span>}
          <span className={`${compact ? "text-3xl" : "text-4xl"} font-extrabold text-peach`}>{pkg.priceLabel}</span>
          <span className="text-sm text-slate-400"> MXN</span>
        </p>

        <ul
          className={`border-y border-slate-border/50 ${compact ? "mt-3 space-y-1.5 py-3 text-xs" : "mt-6 space-y-3 py-5 text-sm"}`}
        >
          <li className="flex gap-3">
            <Clock aria-hidden="true" className="mt-0.5 size-[1.15em] shrink-0 text-glow" />
            {pkg.delivery.launch ? (
              <div>
                <p className="text-slate-300">Versión funcional: {pkg.delivery.launch}</p>
                <p className="text-slate-400">Desarrollo completo: {pkg.delivery.full}</p>
              </div>
            ) : (
              <p className="text-slate-300">Entrega: {pkg.delivery.full}</p>
            )}
          </li>
          <li className="flex gap-3">
            <CreditCard aria-hidden="true" className="mt-0.5 size-[1.15em] shrink-0 text-glow" />
            <p className="text-slate-300">
              <span className="sr-only">Pagos: </span>
              {pkg.payment}
            </p>
          </li>
        </ul>

        {/* En la versión compacta, el límite del paquete se ve al desplegar los beneficios. */}
        <PackageFeatures features={pkg.features} compact={compact} footnote={compact && limitNote} />
        {!compact && limitNote}
      </div>

      <div className="flex flex-col">
        {!compact && pkg.financing.termMonths && (
          <p className="mt-6 flex gap-2 rounded-lg bg-abyss/60 p-3 text-xs text-slate-400">
            <Info className="size-4 shrink-0 text-mauve" />
            {TERM_NOTE}
          </p>
        )}

        <Link
          href={`/cotizador?plan=${pkg.id}`}
          aria-label={`Cotizar el paquete ${pkg.name}`}
          className={`${compact ? "mt-4" : "mt-7"} ${pkg.popular ? buttonStyles.primary : buttonStyles.outline}`}
        >
          Cotizar este paquete
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </article>
  );
}
