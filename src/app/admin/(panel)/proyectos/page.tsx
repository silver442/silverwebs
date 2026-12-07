import type { Metadata } from "next";
import { niches } from "@/data/services";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { requireAdminPage } from "@/lib/auth/admin";
import { listAdminProjects } from "@/lib/db/admin/projects";

export const metadata: Metadata = { title: "Proyectos" };

export default async function AdminProjectsPage() {
  await requireAdminPage();
  const projects = await listAdminProjects();
  return <ProjectsManager projects={projects} niches={niches.map(({ id, title }) => ({ id, title }))} />;
}
