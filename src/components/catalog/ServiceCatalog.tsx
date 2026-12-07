"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Lightbulb, Search, X } from "lucide-react";
import type { ServicePackage } from "@/data/packages";
import type { CaseStudy } from "@/data/portfolio";
import { nicheById, niches, parseNiche, type Niche, type NicheFilter } from "@/data/services";
import { findPackage } from "@/lib/catalog";
import { normalizeText } from "@/lib/format";
import { replaceSearchParams } from "@/lib/links";
import { useCatalog } from "@/components/CatalogProvider";
import { ProjectCard } from "@/components/ProjectCard";
import { CatalogShell, FilterOption, FilterSection } from "@/components/catalog/CatalogLayout";
import { buttonStyles } from "@/components/ui/styles";

function nicheText(niche: Niche): string {
  return normalizeText([niche.title, ...niche.examples, niche.solution, ...niche.features].join(" "));
}

/** Texto buscable de un proyecto, incluido el de sus giros ("dentista" encuentra casos de salud). */
function projectText(project: CaseStudy): string {
  return normalizeText(
    [
      project.name,
      project.description,
      project.projectType,
      ...project.stack,
      ...project.tags,
      ...project.niches.map((id) => nicheText(nicheById[id])),
    ].join(" "),
  );
}

/** Todas las palabras de la búsqueda deben aparecer en el texto. */
function matches(text: string, query: string): boolean {
  return normalizeText(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

function quoteUrl(niche: Niche): string {
  return `/cotizador?plan=${niche.recommendedPackages[0]}`;
}

/** Banner compacto del giro activo, justo arriba del grid. */
function NicheBanner({ niche }: { niche: Niche }) {
  return (
    <section
      aria-labelledby="giro-contexto"
      className="glass-card mb-5 flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <p className="line-clamp-2 text-sm text-slate-300">
        <strong id="giro-contexto" className="text-white">
          {niche.title}
        </strong>{" "}
        · {niche.solution}
      </p>
      <Link
        href={quoteUrl(niche)}
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-peach px-4 py-2 text-sm font-bold text-obsidian transition hover:bg-peach/90 sm:self-auto"
      >
        Cotizar este giro
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}

function ProjectGrid({ items }: { items: CaseStudy[] }) {
  return (
    <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
      {items.map((project) => (
        <ProjectCard key={project.name} project={project} compact />
      ))}
    </div>
  );
}

function StartingPrice({ pkg }: { pkg: ServicePackage | undefined }) {
  if (!pkg) return null;
  return (
    <p className="mt-4 text-xs text-slate-400">
      Desde <span className="font-semibold text-peach">{pkg.priceLabel} MXN</span> · {pkg.name}
    </p>
  );
}

/** Directorio de giros (vista "Todos"), para que cada solución tenga su espacio en el HTML. */
function NicheDirectory() {
  const { packages } = useCatalog();
  return (
    <section aria-labelledby="giros-titulo" className="mt-16">
      <h2 id="giros-titulo" className="text-2xl font-bold text-white sm:text-3xl">
        Soluciones por giro
      </h2>
      <p className="mt-2 max-w-3xl text-slate-400">
        Elige tu giro para ver qué construimos, las funcionalidades que recomendamos y el paquete
        ideal para empezar.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {niches.map((niche) => (
          <article key={niche.id} className="glass-card flex flex-col rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white">{niche.title}</h3>
            <p className="mt-1 text-xs text-mauve">{niche.examples.join(" · ")}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{niche.solution}</p>
            <StartingPrice pkg={findPackage(packages, niche.recommendedPackages[0])} />
            <a
              href={`?giro=${niche.id}`}
              onClick={(e) => {
                e.preventDefault();
                replaceSearchParams({ giro: niche.id });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-peach transition hover:text-peach/75"
            >
              Ver solución para este giro
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Catálogo de proyectos filtrable por giro (`?giro=salud`) y por texto. Sin parámetros
 * muestra todos los proyectos y el directorio de giros, que es lo que queda prerenderizado.
 */
export function ServiceCatalog({ giro = "todos" }: { giro?: NicheFilter }) {
  const { projects } = useCatalog();
  const [query, setQuery] = useState("");
  const hasQuery = query.trim().length > 0;

  const selected = giro === "todos" ? null : nicheById[giro];
  // Si no hay giro elegido, la búsqueda puede apuntar a uno ("dentista" → Salud y Bienestar).
  const contextNiche =
    selected ?? (hasQuery ? niches.find((n) => matches(nicheText(n), query)) ?? null : null);

  const results = projects.filter(
    (p) => (!selected || p.niches.includes(selected.id)) && (!hasQuery || matches(projectText(p), query)),
  );

  // Sin casos propios: proyectos de giros afines (o todos) para no dejar la pantalla vacía.
  const relatedNiches = contextNiche?.related ?? [];
  const related = relatedNiches.length
    ? projects.filter((p) => p.niches.some((id) => relatedNiches.includes(id)))
    : projects;

  const filters = (
    <FilterSection title="Giro">
      <FilterOption
        type="radio"
        name="giro"
        checked={!selected}
        onChange={() => replaceSearchParams({ giro: null })}
        label="Todos los giros"
        count={projects.length}
      />
      {niches.map((n) => (
        <FilterOption
          key={n.id}
          type="radio"
          name="giro"
          checked={selected?.id === n.id}
          onChange={() => replaceSearchParams({ giro: n.id })}
          label={n.title}
          count={projects.filter((p) => p.niches.includes(n.id)).length}
        />
      ))}
    </FilterSection>
  );

  return (
    <>
      <CatalogShell
        filters={filters}
        activeCount={selected ? 1 : 0}
        resultCount={results.length}
        toolbarStart={
          <div className="relative min-w-48 flex-1 sm:max-w-72">
            <label htmlFor="buscar-proyectos" className="sr-only">
              Buscar proyectos
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              id="buscar-proyectos"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Buscar: "dentista", "tienda"…'
              className="w-full rounded-lg border border-slate-border bg-obsidian py-2 pl-9 pr-9 text-sm text-slate-100 placeholder:text-slate-600 focus:border-neon-blue focus:outline-none"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Borrar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        }
        toolbarEnd={
          <>
            <p aria-live="polite" className="text-sm text-slate-300">
              {results.length > 0 ? (
                <>
                  Mostrando <strong className="text-white">{results.length}</strong>{" "}
                  {results.length === 1 ? "proyecto" : "proyectos"}
                </>
              ) : (
                "Sin proyectos con ese criterio"
              )}
            </p>
            {(selected || hasQuery) && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  replaceSearchParams({ giro: null });
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-peach transition hover:text-peach/75"
              >
                <X aria-hidden="true" className="size-4" />
                Limpiar
              </button>
            )}
          </>
        }
      >
        {contextNiche && <NicheBanner niche={contextNiche} />}

        {results.length > 0 ? (
          <ProjectGrid items={results} />
        ) : (
          <section aria-labelledby="proyectos-afines">
            <h2 id="proyectos-afines" className="mb-5 flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
              <Lightbulb aria-hidden="true" className="size-5 text-peach" />
              Proyectos afines que demuestran nuestra calidad y tecnología
            </h2>
            <ProjectGrid items={related} />
            <div className="glass-card mx-auto mt-10 max-w-3xl rounded-2xl p-6 text-center">
              <p className="font-semibold text-white">
                ¿Quieres estrenar tu sitio web en este giro? Cotiza tu proyecto
              </p>
              <Link
                href={contextNiche ? quoteUrl(contextNiche) : "/cotizador"}
                className={`${buttonStyles.primary} mt-4`}
              >
                Cotizar mi proyecto
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </section>
        )}
      </CatalogShell>

      {!selected && !hasQuery && <NicheDirectory />}
    </>
  );
}

/** Versión conectada a la URL; va dentro de `<Suspense fallback={<ServiceCatalog />}>`. */
export function ServiceCatalogFromParams() {
  return <ServiceCatalog giro={parseNiche(useSearchParams().get("giro"))} />;
}
