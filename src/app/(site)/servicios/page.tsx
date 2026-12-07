import { Suspense } from "react";
import type { Metadata } from "next";
import { niches } from "@/data/services";
import { CatalogProvider } from "@/components/CatalogProvider";
import { CatalogHeader } from "@/components/catalog/CatalogLayout";
import { ServiceCatalog, ServiceCatalogFromParams } from "@/components/catalog/ServiceCatalog";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/lib/db/catalog";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

// Se renderiza en cada petición para reflejar al instante lo editado en /admin.
export const dynamic = "force-dynamic";

const description =
  "Soluciones web adaptadas a cada giro: portafolios creativos, salud y bienestar, e-commerce, cursos en línea, servicios financieros y plataformas a la medida. Explora proyectos reales y cotiza el tuyo.";

export const metadata: Metadata = pageMetadata({
  title: "Servicios",
  socialTitle: "Servicios de desarrollo web por giro",
  description,
  path: "/servicios",
});

// Refleja el directorio de giros que se ve en la vista "Todos los giros".
const servicesJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Soluciones web por giro",
  url: absoluteUrl("/servicios"),
  itemListElement: niches.map((niche, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Service",
      name: `Desarrollo web para ${niche.title}`,
      description: niche.solution,
      audience: { "@type": "BusinessAudience", name: niche.examples.join(", ") },
      provider: { "@id": absoluteUrl("/#organization") },
      url: absoluteUrl(`/servicios?giro=${niche.id}`),
    },
  })),
};

export default async function ServiciosPage() {
  const catalog = await getCatalog();
  return (
    <main className="flex-1 bg-abyss pb-24 pt-20">
      <JsonLd data={breadcrumbJsonLd("Servicios", "/servicios")} />
      <JsonLd data={servicesJsonLd} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <CatalogHeader
          eyebrow="Servicios"
          title="Soluciones web para cada giro"
          description="Filtra por tu giro, explora proyectos reales y cotiza el tuyo."
        />
        <CatalogProvider catalog={catalog}>
          {/* useSearchParams necesita Suspense; el fallback es el catálogo completo, sin filtros. */}
          <Suspense fallback={<ServiceCatalog />}>
            <ServiceCatalogFromParams />
          </Suspense>
        </CatalogProvider>
      </div>
    </main>
  );
}
