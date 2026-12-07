"use client";

import { useSearchParams } from "next/navigation";
import { ArrowUpDown, SearchX, X } from "lucide-react";
import { categories, type PackageCategory, type ServicePackage } from "@/data/packages";
import type { ModuleId } from "@/data/quoteOptions";
import { replaceSearchParams } from "@/lib/links";
import { useCatalog } from "@/components/CatalogProvider";
import { PackageCard } from "@/components/PackageCard";
import { CatalogShell, FilterOption, FilterSection, RemovableChip } from "@/components/catalog/CatalogLayout";

const budgets = [
  { id: "hasta-2000", label: "Hasta $2,000", test: (p: ServicePackage) => p.price <= 2000 },
  { id: "3000-15000", label: "$3,000 – $15,000", test: (p: ServicePackage) => p.price >= 3000 && p.price <= 15000 },
  { id: "25000-mas", label: "$25,000+", test: (p: ServicePackage) => p.price >= 25000 },
] as const;

/** Chips combinables: el paquete debe incluir todos los módulos elegidos. */
const featureFilters: { id: string; label: string; module: ModuleId }[] = [
  { id: "dominio", label: "Dominio .com", module: "dominio" },
  { id: "autoadministrable", label: "Autoadministrable", module: "panel" },
  { id: "pagos", label: "Pagos en línea", module: "pagos" },
  { id: "login", label: "Login / App", module: "login" },
];

const sorts = {
  recomendado: {
    label: "Recomendado",
    // Más popular primero, después los destacados del Home y el resto en orden de escalera.
    compare: (a: ServicePackage, b: ServicePackage) =>
      Number(Boolean(b.popular)) - Number(Boolean(a.popular)) ||
      Number(b.featuredOnHome) - Number(a.featuredOnHome) ||
      a.tier - b.tier,
  },
  "precio-asc": { label: "Menor a mayor precio", compare: (a: ServicePackage, b: ServicePackage) => a.price - b.price },
  "precio-desc": { label: "Mayor a menor precio", compare: (a: ServicePackage, b: ServicePackage) => b.price - a.price },
};
type SortId = keyof typeof sorts;

interface Filters {
  category: PackageCategory | null;
  budget: (typeof budgets)[number]["id"] | null;
  features: string[];
  sort: SortId;
}

/** Lee los filtros de la URL (`?categoria=pymes&presupuesto=…&incluye=dominio,pagos&orden=…`). */
function parseFilters(query: string): Filters {
  const params = new URLSearchParams(query);
  const category = categories.find((c) => c.id === params.get("categoria"))?.id ?? null;
  const budget = budgets.find((b) => b.id === params.get("presupuesto"))?.id ?? null;
  const features = (params.get("incluye") ?? "")
    .split(",")
    .filter((id) => featureFilters.some((f) => f.id === id));
  const sortParam = params.get("orden");
  const sort = sortParam && sortParam in sorts ? (sortParam as SortId) : "recomendado";
  return { category, budget, features, sort };
}

function applyFilters(
  packages: ServicePackage[],
  { category, budget, features, sort }: Filters,
): ServicePackage[] {
  const budgetTest = budgets.find((b) => b.id === budget)?.test;
  const modules = featureFilters.filter((f) => features.includes(f.id)).map((f) => f.module);
  return packages
    .filter(
      (pkg) =>
        (!category || pkg.category === category) &&
        (!budgetTest || budgetTest(pkg)) &&
        modules.every((m) => pkg.includedModuleIds.includes(m)),
    )
    .sort(sorts[sort].compare);
}

const selectClass =
  "rounded-lg border border-slate-border bg-obsidian py-2 pl-3 pr-8 text-sm text-slate-100 focus:border-neon-blue focus:outline-none";

/**
 * Catálogo filtrable de paquetes. Sin filtros muestra los 8, así el HTML prerenderizado
 * (fallback de Suspense) ya contiene todo el catálogo.
 */
export function PackageCatalog({ query = "" }: { query?: string }) {
  const { packages } = useCatalog();
  const filters = parseFilters(query);
  const results = applyFilters(packages, filters);
  const activeCategory = categories.find((c) => c.id === filters.category);
  const activeBudget = budgets.find((b) => b.id === filters.budget);
  const activeFeatures = featureFilters.filter((f) => filters.features.includes(f.id));
  const activeCount = Number(Boolean(activeCategory)) + Number(Boolean(activeBudget)) + activeFeatures.length;

  /** Contador facetado: resultados si solo cambiara ese grupo de filtros. */
  const countWith = (change: Partial<Filters>) => applyFilters(packages, { ...filters, ...change }).length;

  const toggledFeatures = (id: string) =>
    filters.features.includes(id) ? filters.features.filter((f) => f !== id) : [...filters.features, id];

  const clearFilters = () =>
    replaceSearchParams({ categoria: null, presupuesto: null, incluye: null });

  const sidebar = (
    <>
      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-peach transition hover:text-peach/75"
        >
          <X aria-hidden="true" className="size-4" />
          Limpiar filtros
        </button>
      )}
      <FilterSection title="Categoría">
        <FilterOption
          type="radio"
          name="categoria"
          checked={!filters.category}
          onChange={() => replaceSearchParams({ categoria: null })}
          label="Todas"
          count={countWith({ category: null })}
        />
        {categories.map((c) => (
          <FilterOption
            key={c.id}
            type="radio"
            name="categoria"
            checked={filters.category === c.id}
            onChange={() => replaceSearchParams({ categoria: c.id })}
            label={c.label}
            count={countWith({ category: c.id })}
          />
        ))}
      </FilterSection>
      <FilterSection title="Presupuesto">
        <FilterOption
          type="radio"
          name="presupuesto"
          checked={!filters.budget}
          onChange={() => replaceSearchParams({ presupuesto: null })}
          label="Todos"
          count={countWith({ budget: null })}
        />
        {budgets.map((b) => (
          <FilterOption
            key={b.id}
            type="radio"
            name="presupuesto"
            checked={filters.budget === b.id}
            onChange={() => replaceSearchParams({ presupuesto: b.id })}
            label={b.label}
            count={countWith({ budget: b.id })}
          />
        ))}
      </FilterSection>
      <FilterSection title="Incluye">
        {featureFilters.map((f) => (
          <FilterOption
            key={f.id}
            type="checkbox"
            name="incluye"
            checked={filters.features.includes(f.id)}
            onChange={() => replaceSearchParams({ incluye: toggledFeatures(f.id).join(",") })}
            label={f.label}
            count={countWith({ features: [...new Set([...filters.features, f.id])] })}
          />
        ))}
      </FilterSection>
    </>
  );

  return (
    <CatalogShell
      filters={sidebar}
      activeCount={activeCount}
      resultCount={results.length}
      toolbarStart={
        <>
          <p aria-live="polite" className="text-sm text-slate-300">
            Mostrando <strong className="text-white">{results.length}</strong> de {packages.length} paquetes
          </p>
          {activeCategory && (
            <RemovableChip label={activeCategory.label} onRemove={() => replaceSearchParams({ categoria: null })} />
          )}
          {activeBudget && (
            <RemovableChip label={activeBudget.label} onRemove={() => replaceSearchParams({ presupuesto: null })} />
          )}
          {activeFeatures.map((f) => (
            <RemovableChip
              key={f.id}
              label={f.label}
              onRemove={() => replaceSearchParams({ incluye: toggledFeatures(f.id).join(",") })}
            />
          ))}
        </>
      }
      toolbarEnd={
        <label className="flex items-center gap-2 text-sm text-slate-400">
          <ArrowUpDown aria-hidden="true" className="size-4 text-glow" />
          <span className="sr-only sm:not-sr-only">Ordenar:</span>
          <select
            className={selectClass}
            value={filters.sort}
            onChange={(e) =>
              replaceSearchParams({ orden: e.target.value === "recomendado" ? null : e.target.value })
            }
          >
            {(Object.keys(sorts) as SortId[]).map((id) => (
              <option key={id} value={id}>
                {sorts[id].label}
              </option>
            ))}
          </select>
        </label>
      }
    >
      {activeCategory && (
        <p className="mb-4 text-sm text-slate-400">
          <strong className="text-white">{activeCategory.title}</strong> · {activeCategory.description}
        </p>
      )}

      {results.length > 0 ? (
        <div className="grid grid-cols-1 items-stretch gap-5 pt-3 md:grid-cols-2 xl:grid-cols-3">
          {results.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} compact />
          ))}
        </div>
      ) : (
        <div className="glass-card mx-auto max-w-xl rounded-2xl p-8 text-center">
          <SearchX aria-hidden="true" className="mx-auto size-10 text-glow" />
          <p className="mt-4 font-semibold text-white">Ningún paquete coincide con esos filtros.</p>
          <p className="mt-2 text-sm text-slate-400">
            Prueba con otra combinación o limpia los filtros para ver los {packages.length} paquetes.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-peach transition hover:text-peach/75"
          >
            <X aria-hidden="true" className="size-4" />
            Limpiar filtros
          </button>
        </div>
      )}
    </CatalogShell>
  );
}

/** Versión conectada a la URL; va dentro de `<Suspense fallback={<PackageCatalog />}>`. */
export function PackageCatalogFromParams() {
  return <PackageCatalog query={useSearchParams().toString()} />;
}
