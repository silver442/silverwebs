import Image from "next/image";
import { Code2, ExternalLink, Radio, MousePointerClick } from "lucide-react";
import type { CaseStudy } from "@/data/portfolio";

const tagClass = "rounded-md bg-glow/10 px-2 py-0.5 text-[0.7rem] sm:px-2.5 sm:py-1 sm:text-xs text-slate-200 ring-1 ring-glow/30";

export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
      {tags.map((tag) => (
        <li key={tag} className={tagClass}>
          {tag}
        </li>
      ))}
    </ul>
  );
}

function StatusBadge({ status }: { status: CaseStudy["statusBadge"] }) {
  const live = status === "Proyecto en vivo";
  const Icon = live ? Radio : MousePointerClick;
  return (
    <span
      className={`absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold shadow-lg backdrop-blur ${
        live ? "bg-emerald-950/80 text-emerald-300 ring-1 ring-emerald-400/50" : "bg-abyss/80 text-[#8fb8ff] ring-1 ring-glow/50"
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {status}
    </span>
  );
}

/** `compact`: versión densa para el catálogo, para que la primera fila quepa arriba del doblez. */
export function ProjectCard({ project, compact = false }: { project: CaseStudy; compact?: boolean }) {
  return (
    <article className="glass-card group flex w-full flex-col overflow-hidden rounded-2xl">
      <div className={`relative flex items-center ${compact ? "h-36 sm:h-40" : "h-36 sm:h-44 lg:h-48"} justify-center overflow-hidden border-b border-slate-border/50 bg-gradient-to-br from-midnight via-royal/60 to-surface`}>
        <StatusBadge status={project.statusBadge} />
        {project.image ? (
          <Image
            src={project.image}
            alt={`Captura del sitio ${project.name}`}
            fill
            sizes="(min-width: 1280px) 340px, (min-width: 768px) 50vw, 100vw"
            className="object-cover object-top transition duration-500 group-hover:scale-105"
          />
        ) : (
          <Code2 className="size-10 text-glow transition group-hover:scale-110" />
        )}
      </div>
      <div className={`flex flex-1 flex-col ${compact ? "p-4 sm:p-5" : "p-4 sm:p-6 lg:p-7"}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-peach/80">{project.projectType}</p>
        <h3 className="mt-1.5 text-base font-bold text-white sm:text-lg">{project.name}</h3>
        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400 sm:mt-2 sm:text-sm">{project.description}</p>
        <TagList tags={project.stack} />
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-4 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-peach ${compact ? "" : "sm:mt-6"} sm:text-sm transition hover:text-peach/75`}
          >
            Visitar sitio
            <ExternalLink className="size-4" />
            <span className="sr-only">(se abre en una pestaña nueva)</span>
          </a>
        )}
      </div>
    </article>
  );
}
