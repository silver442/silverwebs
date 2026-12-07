import { Suspense } from "react";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Portfolio } from "@/components/Portfolio";
import { Services } from "@/components/Services";
import { faqs } from "@/data/faq";
import { homePackages, packages, type ServicePackage } from "@/data/packages";
import { projects } from "@/data/portfolio";
import { getActivePackages } from "@/lib/db/packages";
import { getHomeProjects } from "@/lib/db/projects";
import { absoluteUrl, offerJsonLd } from "@/lib/seo";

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

/** Paquetes desde D1 en cada petición; el fallback de Suspense usa los datos estáticos. */
async function ServicesFromDb() {
  const active = await getActivePackages();
  const featured = active.filter((pkg) => pkg.featuredOnHome);
  return (
    <>
      <JsonLd data={offerCatalogJsonLd(featured)} />
      <Services packages={featured} totalPackages={active.length} />
    </>
  );
}

async function PortfolioFromDb() {
  return <Portfolio projects={await getHomeProjects()} />;
}

function SectionDivider() {
  return <div aria-hidden="true" className="section-divider mx-auto max-w-5xl" />;
}

export default function Home() {
  return (
    <main className="flex-1 bg-abyss">
      <JsonLd data={faqJsonLd} />
      <Hero />
      <Suspense fallback={<Services packages={homePackages} totalPackages={packages.length} />}>
        <ServicesFromDb />
      </Suspense>
      <SectionDivider />
      <Suspense fallback={<Portfolio projects={projects} />}>
        <PortfolioFromDb />
      </Suspense>
      <SectionDivider />
      <Faq />
      <SectionDivider />
      <Contact />
    </main>
  );
}
