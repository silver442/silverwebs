import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Calculator } from "lucide-react";
import { groupByCategory, type ServicePackage } from "@/data/packages";
import { CatalogProvider } from "@/components/CatalogProvider";
import { CatalogHeader } from "@/components/catalog/CatalogLayout";
import { PackageCatalog, PackageCatalogFromParams } from "@/components/catalog/PackageCatalog";
import { JsonLd } from "@/components/JsonLd";
import { MaintenanceCard } from "@/components/MaintenanceCard";
import { buttonStyles } from "@/components/ui/styles";
import { getCatalog } from "@/lib/db/catalog";
import { absoluteUrl, breadcrumbJsonLd, offerJsonLd, pageMetadata } from "@/lib/seo";

const description =
  "Compara los 8 paquetes de desarrollo web de SilverWebs: desde un portafolio de $500 MXN hasta plataformas a la medida con servidor dedicado. Precios claros, pagos en cuotas y código 100% tuyo.";

export const metadata: Metadata = pageMetadata({
  title: "Paquetes",
  socialTitle: "Paquetes y precios de desarrollo web",
  description,
  path: "/paquetes",
});

function catalogJsonLd(packages: ServicePackage[]) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Paquetes de desarrollo web SilverWebs",
    url: absoluteUrl("/paquetes"),
    itemListElement: groupByCategory(packages).map((category) => ({
      "@type": "OfferCatalog",
      name: category.title,
      description: category.description,
      itemListElement: category.packages.map(offerJsonLd),
    })),
  };
}

/** Paquetes desde D1 en cada petición; el fallback de Suspense usa los datos estáticos. */
async function PackageCatalogFromDb() {
  const catalog = await getCatalog();
  return (
    <>
      <JsonLd data={catalogJsonLd(catalog.packages)} />
      <CatalogProvider catalog={catalog}>
        <PackageCatalogFromParams />
      </CatalogProvider>
    </>
  );
}

export default function PaquetesPage() {
  return (
    <main className="flex-1 bg-abyss pb-24 pt-20">
      <JsonLd data={breadcrumbJsonLd("Paquetes", "/paquetes")} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <CatalogHeader
          eyebrow="Paquetes"
          title="Catálogo de paquetes web"
          description="8 paquetes con precios claros, pagos en cuotas y código 100% tuyo."
        />

        <Suspense fallback={<PackageCatalog />}>
          <PackageCatalogFromDb />
        </Suspense>

        <section className="glass-card glow-ring mx-auto mt-20 max-w-5xl rounded-2xl p-6 text-center sm:p-8">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            ¿No sabes qué paquete elegir? Simula tu cotización en minutos
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
            Elige un paquete, agrega módulos extra y calcula al instante tu anticipo y tus cuotas.
          </p>
          <Link href="/cotizador" className={`${buttonStyles.primary} mt-6`}>
            <Calculator aria-hidden="true" className="size-4" />
            Ir al cotizador
          </Link>
        </section>

        <MaintenanceCard className="mt-8" />
      </div>
    </main>
  );
}
