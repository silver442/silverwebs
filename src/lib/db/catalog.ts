import "server-only";
import type { Catalog } from "@/lib/catalog";
import { getActivePackages, getQuoteModules } from "./packages";
import { getActiveProjects } from "./projects";

/** Catálogo completo (paquetes, módulos y proyectos) leído de D1, con respaldo estático. */
export async function getCatalog(): Promise<Catalog> {
  const [packages, modules, projects] = await Promise.all([
    getActivePackages(),
    getQuoteModules(),
    getActiveProjects(),
  ]);
  return { packages, modules, projects };
}
