import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Portfolio } from "@/components/Portfolio";
import { Services } from "@/components/Services";
import { faqs } from "@/data/faq";
import type { ServicePackage } from "@/data/packages";
import { getActivePackages } from "@/lib/db/packages";
import { getHomeProjects } from "@/lib/db/projects";
import { absoluteUrl, offerJsonLd } from "@/lib/seo";

// Se renderiza en cada petición para reflejar al instante lo editado en /admin.
export const dynamic = "force-dynamic";

// Los JSON-LD reflejan el contenido visible de las secciones FAQ y Servicios (Google exige que coincidan).
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

function offerCatalogJsonLd(list: ServicePackage[]) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Paquetes de desarrollo web",
    url: absoluteUrl("/paquetes"),
    itemListElement: list.map(offerJsonLd),
  };
}

function SectionDivider() {
  return <div aria-hidden="true" className="section-divider mx-auto max-w-5xl" />;
}

export default async function Home() {
  // Paquetes y proyectos desde D1 (con respaldo estático si no responde).
  const [packages, projects] = await Promise.all([getActivePackages(), getHomeProjects()]);
  const featured = packages.filter((pkg) => pkg.featuredOnHome);
  return (
    <main className="flex-1 bg-abyss">
      <JsonLd data={faqJsonLd} />
      <JsonLd data={offerCatalogJsonLd(featured)} />
      <Hero />
      <Services packages={featured} totalPackages={packages.length} />
      <SectionDivider />
      <Portfolio projects={projects} />
      <SectionDivider />
      <Faq />
      <SectionDivider />
      <Contact />
    </main>
  );
}
