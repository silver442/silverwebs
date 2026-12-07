import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { upcomingProjects, type CaseStudy, type Project } from "@/data/portfolio";
import { PortfolioCarousel } from "@/components/PortfolioCarousel";
import { ProjectCard, TagList } from "@/components/ProjectCard";
import { LightStreaks } from "@/components/ui/LightStreaks";
import { SectionHeading } from "@/components/ui/SectionHeading";

function UpcomingCard({ project }: { project: Project }) {
  return (
    <article className="glass-card group flex flex-col overflow-hidden rounded-2xl sm:flex-row sm:items-center">
      {project.illustration && (
        <div className="relative h-32 shrink-0 sm:h-40 sm:w-48 lg:w-56">
          <Image
            src={project.illustration}
            alt=""
            fill
            sizes="(min-width: 1024px) 14rem, (min-width: 640px) 12rem, 100vw"
            className="fade-edges object-contain transition duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex-1 p-4 pt-0 sm:py-6 sm:pl-2 sm:pr-6">
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-base font-bold text-white sm:text-lg">{project.name}</h4>
          <span className="shrink-0 rounded-full bg-mauve/20 px-2.5 py-1 text-xs font-semibold text-[#d9a9c0] ring-1 ring-mauve">
            En desarrollo
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-400 sm:mt-2 sm:text-sm">{project.description}</p>
        <TagList tags={project.stack} />
      </div>
    </article>
  );
}

export function Portfolio({ projects }: { projects: CaseStudy[] }) {
  return (
    <section id="proyectos" className="relative overflow-hidden py-20 sm:py-24 lg:py-28">
      <LightStreaks position="bottom-right" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Proyectos"
          title="Casos de éxito"
          description="Proyectos reales construidos a la medida, desde e-commerce hasta plataformas en tiempo real."
        />
        <PortfolioCarousel>
          {projects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </PortfolioCarousel>
        <div className="mt-8 flex justify-center">
          <Link
            href="/servicios"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-peach transition hover:text-peach/75"
          >
            Ver catálogo completo por giro
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="mt-16 lg:mt-24">
          <h3 className="mb-6 flex flex-wrap items-center gap-3 text-xl font-bold text-white sm:mb-8 sm:text-2xl">
            Próximos Lanzamientos
            <span className="rounded-full bg-mauve/20 px-3 py-1 text-xs font-semibold text-[#d9a9c0] ring-1 ring-mauve">
              En Desarrollo
            </span>
          </h3>
          <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
            {upcomingProjects.map((project) => (
              <UpcomingCard key={project.name} project={project} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
