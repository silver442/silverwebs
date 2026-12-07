import { packages, type PackageId, type ServicePackage } from "@/data/packages";
import { projects, type CaseStudy } from "@/data/portfolio";
import { quoteModules, type QuoteModule } from "@/data/quoteOptions";

/** Contenido editable desde /admin (D1). Solo incluye elementos activos, en su orden. */
export interface Catalog {
  packages: ServicePackage[];
  modules: QuoteModule[];
  projects: CaseStudy[];
}

/** Respaldo con los datos de src/data: se usa en el HTML prerenderizado y si D1 no responde. */
export const staticCatalog: Catalog = { packages, modules: quoteModules, projects };

export function findPackage(list: ServicePackage[], id: PackageId | undefined) {
  return id ? list.find((pkg) => pkg.id === id) : undefined;
}
