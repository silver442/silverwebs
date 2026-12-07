import "server-only";
import type { ProjectStatus } from "@/data/portfolio";
import type { NicheId } from "@/data/services";
import type { AdminProject, ProjectInput } from "@/lib/admin/types";
import { parseJson } from "@/lib/db/client";
import {
  bit,
  deleteRow,
  insertRow,
  json,
  moveRow,
  nextSortOrder,
  requireDb,
  toColumns,
  updateRow,
  withoutAutoSort,
  type SqlValue,
} from "./sql";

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
  updated_at: string;
}

function toAdminProject(row: ProjectRow): AdminProject {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    url: row.url ?? "",
    imageUrl: row.image_url ?? "",
    projectType: row.project_type,
    statusBadge: row.status_badge as ProjectStatus,
    niches: parseJson<NicheId[]>(row.niches_json, []),
    stack: parseJson<string[]>(row.stack_json, []),
    tags: parseJson<string[]>(row.tags_json, []),
    featuredOnHome: row.featured_on_home === 1,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
    updatedAt: row.updated_at,
  };
}

const projectMap: { [K in keyof ProjectInput]: (v: ProjectInput[K]) => [string, SqlValue] } = {
  slug: (v) => ["slug", v],
  title: (v) => ["title", v],
  description: (v) => ["description", v],
  url: (v) => ["url", v || null],
  imageUrl: (v) => ["image_url", v || null],
  projectType: (v) => ["project_type", v],
  statusBadge: (v) => ["status_badge", v],
  niches: (v) => ["niches_json", json(v)],
  stack: (v) => ["stack_json", json(v)],
  tags: (v) => ["tags_json", json(v)],
  featuredOnHome: (v) => ["featured_on_home", bit(v)],
  sortOrder: (v) => ["sort_order", v],
  isActive: (v) => ["is_active", bit(v)],
};

export async function listAdminProjects(): Promise<AdminProject[]> {
  const db = await requireDb();
  const { results } = await db.prepare("SELECT * FROM projects ORDER BY sort_order, created_at").all<ProjectRow>();
  return results.map(toAdminProject);
}

export async function createProject(input: Partial<ProjectInput>): Promise<string> {
  const db = await requireDb();
  const id = crypto.randomUUID();
  const sortOrder =
    input.sortOrder === undefined || input.sortOrder < 0 ? await nextSortOrder(db, "projects") : input.sortOrder;
  await insertRow(db, "projects", { id, ...toColumns({ ...input, sortOrder }, projectMap) });
  return id;
}

export async function updateProject(id: string, input: Partial<ProjectInput>): Promise<boolean> {
  return updateRow(await requireDb(), "projects", id, toColumns(withoutAutoSort(input), projectMap));
}

export async function moveProject(id: string, direction: "up" | "down"): Promise<boolean> {
  return moveRow(await requireDb(), "projects", id, direction);
}

export async function deleteProject(id: string): Promise<boolean> {
  return deleteRow(await requireDb(), "projects", id);
}
