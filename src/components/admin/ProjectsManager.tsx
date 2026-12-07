"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import type { Niche } from "@/data/services";
import { slugify, type AdminProject, type ProjectInput } from "@/lib/admin/types";
import { ChipsInput } from "./ChipsInput";
import { ImageUpload } from "./ImageUpload";
import { Badge, buttonClass, Drawer, ErrorMessage, Field, inputClass, Thumb, Toggle, useAdminApi } from "./ui";

type NicheOption = Pick<Niche, "id" | "title">;

const PROJECT_TYPES = ["Portafolio", "E-commerce", "Plataforma Fintech", "Plataforma en Tiempo Real", "Sitio corporativo", "Landing page"];

const emptyProject: ProjectInput = {
  slug: "",
  title: "",
  description: "",
  url: "",
  imageUrl: "",
  projectType: "",
  statusBadge: "Proyecto en vivo",
  niches: [],
  stack: [],
  tags: [],
  featuredOnHome: true,
  sortOrder: -1,
  isActive: true,
};

export function ProjectsManager({ projects, niches }: { projects: AdminProject[]; niches: NicheOption[] }) {
  const { call, pending, error } = useAdminApi();
  const [editing, setEditing] = useState<AdminProject | "new" | null>(null);
  const nicheTitle = Object.fromEntries(niches.map((n) => [n.id, n.title]));

  const patch = (id: string, body: object) => call(`/api/admin/projects/${encodeURIComponent(id)}`, "PATCH", body);
  const remove = async (project: AdminProject) => {
    if (!window.confirm(`¿Eliminar "${project.title}"? Esta acción no se puede deshacer.`)) return;
    await call(`/api/admin/projects/${encodeURIComponent(project.id)}`, "DELETE");
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Proyectos</h1>
          <p className="mt-1 text-sm text-slate-400">Casos del carrusel del Home y del catálogo de /servicios.</p>
        </div>
        <button type="button" onClick={() => setEditing("new")} className={buttonClass.primary}>
          <Plus className="size-4" />
          Nuevo proyecto
        </button>
      </header>

      <ErrorMessage message={error} />

      {projects.length === 0 ? (
        <p className="glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
          Aún no hay proyectos en la base de datos; el sitio muestra los de respaldo.
        </p>
      ) : (
        <ul className="space-y-3">
          {projects.map((project, i) => (
            <li
              key={project.id}
              className={`glass-card flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center ${project.isActive ? "" : "opacity-60"}`}
            >
              <Thumb src={project.imageUrl} alt="" className="h-24 w-full shrink-0 rounded-lg md:h-16 md:w-28" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-white">{project.title}</h2>
                  <Badge tone={project.statusBadge === "Demo interactiva" ? "mauve" : "green"}>{project.statusBadge}</Badge>
                  {project.projectType && <Badge>{project.projectType}</Badge>}
                </div>
                <p className="mt-1 truncate text-xs text-slate-400">{project.description}</p>
                <p className="mt-1 flex flex-wrap gap-1.5 text-xs text-slate-500">
                  {project.niches.map((id) => (
                    <span key={id}>#{nicheTitle[id] ?? id}</span>
                  ))}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Toggle label="Activo" checked={project.isActive} disabled={pending} onChange={(v) => patch(project.id, { isActive: v })} />
                <Toggle
                  label="Home"
                  checked={project.featuredOnHome}
                  disabled={pending}
                  onChange={(v) => patch(project.id, { featuredOnHome: v })}
                />
                <div className="flex gap-1.5">
                  <button type="button" aria-label="Subir" disabled={pending || i === 0} onClick={() => patch(project.id, { move: "up" })} className={buttonClass.icon}>
                    <ArrowUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bajar"
                    disabled={pending || i === projects.length - 1}
                    onClick={() => patch(project.id, { move: "down" })}
                    className={buttonClass.icon}
                  >
                    <ArrowDown className="size-4" />
                  </button>
                  {project.url && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label="Abrir sitio" className={buttonClass.icon}>
                      <ExternalLink className="size-4" />
                    </a>
                  )}
                  <button type="button" aria-label="Editar" onClick={() => setEditing(project)} className={buttonClass.icon}>
                    <Pencil className="size-4" />
                  </button>
                  <button type="button" aria-label="Eliminar" disabled={pending} onClick={() => remove(project)} className={buttonClass.icon}>
                    <Trash2 className="size-4 text-red-300" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Nuevo proyecto" : `Editar: ${editing?.title ?? ""}`}
        wide
      >
        {editing !== null && (
          <ProjectForm
            key={editing === "new" ? "new" : editing.id}
            project={editing === "new" ? null : editing}
            niches={niches}
            onDone={() => setEditing(null)}
          />
        )}
      </Drawer>
    </div>
  );
}

function ProjectForm({
  project,
  niches,
  onDone,
}: {
  project: AdminProject | null;
  niches: NicheOption[];
  onDone: () => void;
}) {
  const { call, pending, error } = useAdminApi();
  const [form, setForm] = useState<ProjectInput>(() => {
    if (!project) return emptyProject;
    const { id: _id, updatedAt: _updatedAt, ...input } = project;
    void _id;
    void _updatedAt;
    return input;
  });
  // En altas, el slug sigue al título hasta que se edita a mano.
  const [slugTouched, setSlugTouched] = useState(project !== null);

  const set = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const done = project
      ? await call(`/api/admin/projects/${encodeURIComponent(project.id)}`, "PATCH", form)
      : await call("/api/admin/projects", "POST", form);
    if (done) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Imagen">
        <ImageUpload value={form.imageUrl} onChange={(url) => set("imageUrl", url)} nameHint={form.slug || form.title} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título">
          <input
            required
            value={form.title}
            onChange={(e) => {
              set("title", e.target.value);
              if (!slugTouched) set("slug", slugify(e.target.value));
            }}
            className={inputClass}
          />
        </Field>
        <Field label="Slug" hint="Se genera del título; solo minúsculas, números y guiones.">
          <input
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", slugify(e.target.value));
            }}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Descripción">
        <textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputClass} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="URL del proyecto">
          <input type="url" value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" className={inputClass} />
        </Field>
        <Field label="Tipo">
          <input
            list="tipos-proyecto"
            value={form.projectType}
            onChange={(e) => set("projectType", e.target.value)}
            placeholder="E-commerce, Portafolio…"
            className={inputClass}
          />
          <datalist id="tipos-proyecto">
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </Field>
        <Field label="Estado visible">
          <select
            value={form.statusBadge}
            onChange={(e) => set("statusBadge", e.target.value as ProjectInput["statusBadge"])}
            className={inputClass}
          >
            <option>Proyecto en vivo</option>
            <option>Demo interactiva</option>
          </select>
        </Field>
        <Field label="Orden" hint="Menor = primero. Vacío = al final.">
          <input
            type="number"
            min={0}
            value={form.sortOrder < 0 ? "" : form.sortOrder}
            onChange={(e) => set("sortOrder", e.target.value === "" ? -1 : Number(e.target.value))}
            className={inputClass}
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-300">Giros</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {niches.map((niche) => (
            <label key={niche.id} className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={form.niches.includes(niche.id)}
                onChange={(e) =>
                  set("niches", e.target.checked ? [...form.niches, niche.id] : form.niches.filter((n) => n !== niche.id))
                }
                className="size-4 accent-[#2E4C9D]"
              />
              {niche.title}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Stack" hint="Enter o coma para agregar.">
        <ChipsInput ariaLabel="Stack" values={form.stack} onChange={(v) => set("stack", v)} placeholder="Next.js, Supabase…" />
      </Field>
      <Field label="Etiquetas de búsqueda" hint='Palabras que la gente busca en /servicios ("tienda", "dentista"…).'>
        <ChipsInput ariaLabel="Etiquetas" values={form.tags} onChange={(v) => set("tags", v)} placeholder="tienda, catálogo…" />
      </Field>

      <div className="flex flex-wrap gap-6">
        <Toggle label="Activo (visible en el sitio)" checked={form.isActive} onChange={(v) => set("isActive", v)} />
        <Toggle label="Mostrar en el carrusel del Home" checked={form.featuredOnHome} onChange={(v) => set("featuredOnHome", v)} />
      </div>

      <ErrorMessage message={error} />
      <div className="flex justify-end gap-3 border-t border-slate-border/60 pt-5">
        <button type="button" onClick={onDone} className={buttonClass.ghost}>
          Cancelar
        </button>
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Guardando…" : project ? "Guardar cambios" : "Crear proyecto"}
        </button>
      </div>
    </form>
  );
}
