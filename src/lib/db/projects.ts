import "server-only";
import { cache } from "react";
import { projects as staticProjects, type CaseStudy, type ProjectStatus } from "@/data/portfolio";
import { nicheById, type NicheId } from "@/data/services";
import { getDb, parseJson } from "./client";

interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  url: string | null;
  image_url: string | null;
  project_type: string;
  status_badge: string;
  niches_json: string;
  stack_json: string;
  tags_json: string;
  featured_on_home: number;
  sort_order: number;
  is_active: number;
}

export interface DbProject extends CaseStudy {
  slug: string;
  featuredOnHome: boolean;
}

const STATUSES: ProjectStatus[] = ["Proyecto en vivo", "Demo interactiva"];

function toProject(row: ProjectRow): DbProject {
  return {
    slug: row.slug,
    name: row.title,
    description: row.description,
    url: row.url || undefined,
    image: row.image_url || undefined,
    projectType: row.project_type,
    statusBadge: STATUSES.find((s) => s === row.status_badge) ?? "Proyecto en vivo",
    // Ignora giros que ya no existan en data/services.ts.
    niches: parseJson<string[]>(row.niches_json, []).filter((id): id is NicheId => id in nicheById),
    stack: parseJson<string[]>(row.stack_json, []),
    tags: parseJson<string[]>(row.tags_json, []),
    featuredOnHome: row.featured_on_home === 1,
  };
}

const fallback = (): DbProject[] =>
  staticProjects.map((p) => ({
    ...p,
    slug: p.name.toLowerCase().replace(/\s+/g, "-"),
    featuredOnHome: true,
  }));

/** Todas las filas (activas e inactivas) en orden; `null` si D1 no está disponible o está vacía. */
const loadRows = cache(async (): Promise<ProjectRow[] | null> => {
  const db = await getDb();
  if (!db) return null;
  try {
    const { results } = await db
      .prepare("SELECT * FROM projects ORDER BY sort_order, created_at")
      .all<ProjectRow>();
    return results.length ? results : null;
  } catch (error) {
    console.error("D1 (projects):", error);
    return null;
  }
});

/** Proyectos publicados (catálogo de /servicios). */
export async function getActiveProjects(): Promise<DbProject[]> {
  const rows = await loadRows();
  return rows ? rows.filter((row) => row.is_active === 1).map(toProject) : fallback();
}

/** Proyectos del carrusel del Home. */
export async function getHomeProjects(): Promise<DbProject[]> {
  return (await getActiveProjects()).filter((p) => p.featuredOnHome);
}
