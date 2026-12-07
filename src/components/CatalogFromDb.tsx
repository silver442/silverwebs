import { getCatalog } from "@/lib/db/catalog";
import { CatalogProvider } from "@/components/CatalogProvider";

/**
 * Lee el catálogo de D1 en cada petición y lo pone a disposición de los componentes cliente
 * (`useCatalog`). Debe ir dentro de un `<Suspense>` cuyo fallback use los datos estáticos.
 */
export async function CatalogFromDb({ children }: { children: React.ReactNode }) {
  return <CatalogProvider catalog={await getCatalog()}>{children}</CatalogProvider>;
}
