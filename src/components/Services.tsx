import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import type { ServicePackage } from "@/data/packages";
import { MaintenanceCard } from "@/components/MaintenanceCard";
import { PackageCard } from "@/components/PackageCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonStyles } from "@/components/ui/styles";

/** `packages`: destacados del Home; `totalPackages`: cuántos hay en /paquetes. */
export function Services({
  packages,
  totalPackages,
}: {
  packages: ServicePackage[];
  totalPackages: number;
}) {
  return (
    <section id="servicios" className="py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Servicios"
          title="Paquetes claros para hacer crecer tu PyME"
          description="Comercios y catálogos, salud y bienestar, servicios profesionales: elige el punto de partida ideal. Todos incluyen código 100% de tu propiedad en GitHub y despliegue profesional."
        />

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-3 lg:gap-6">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>

        <div className="glass-card glow-ring mx-auto mt-14 max-w-5xl rounded-2xl p-6 text-center sm:p-8 lg:mt-16">
          <span className="mx-auto flex size-11 items-center justify-center rounded-xl border border-glow/30 bg-glow/10">
            <LayoutGrid className="size-5 text-glow" />
          </span>
          <p className="mx-auto mt-4 max-w-2xl text-base font-semibold text-white sm:text-lg">
            ¿Buscas un portafolio inicial desde $500 MXN o una plataforma a la medida con servidor
            dedicado?
          </p>
          <Link href="/paquetes" className={`${buttonStyles.primary} mt-6`}>
            Ver los {totalPackages} paquetes completos
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <MaintenanceCard className="mt-8" />
      </div>
    </section>
  );
}
