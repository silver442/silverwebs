import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogProvider } from "@/components/CatalogProvider";
import { QuoteCalculator } from "@/components/quote/QuoteCalculator";
import { QuoteCalculatorFromParams } from "@/components/quote/QuoteCalculatorFromParams";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/lib/db/catalog";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

// Se renderiza en cada petición para reflejar al instante lo editado en /admin.
export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Cotizador",
  socialTitle: "Cotizador de páginas web en línea",
  description:
    "Simula la cotización de tu sitio o plataforma web: elige paquete, módulos extra y plan de pagos, y obtén al instante el total estimado.",
  path: "/cotizador",
});

export default async function CotizadorPage() {
  const catalog = await getCatalog();
  return (
    <main className="flex-1">
      <JsonLd data={breadcrumbJsonLd("Cotizador", "/cotizador")} />
      {/* El fallback es el cotizador con valores por defecto: el HTML prerenderizado ya es usable. */}
      <CatalogProvider catalog={catalog}>
        <Suspense fallback={<QuoteCalculator />}>
          <QuoteCalculatorFromParams />
        </Suspense>
      </CatalogProvider>
    </main>
  );
}
