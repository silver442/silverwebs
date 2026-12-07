"use client";

import { createContext, useContext } from "react";
import { staticCatalog, type Catalog } from "@/lib/catalog";

const CatalogContext = createContext<Catalog>(staticCatalog);

/** Fuera del provider (p. ej. en los fallbacks de Suspense) se usa el catálogo estático. */
export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: React.ReactNode }) {
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

export function useCatalog(): Catalog {
  return useContext(CatalogContext);
}
