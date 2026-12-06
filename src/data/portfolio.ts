import type { NicheId } from "@/data/services";

export interface Project {
  name: string;
  description: string;
  /** Stack tecnológico o etiquetas visibles en la tarjeta. */
  stack: string[];
  image?: string;
  /** Ilustración decorativa para proyectos que aún no tienen captura. */
  illustration?: string;
  url?: string;
}

export type ProjectStatus = "Proyecto en vivo" | "Demo interactiva";

/** Caso publicado: se muestra en el carrusel del Home y en el catálogo de /servicios. */
export interface CaseStudy extends Project {
  /** Giros (ver data/services.ts) a los que aplica el proyecto. */
  niches: NicheId[];
  projectType: string;
  statusBadge: ProjectStatus;
  /** Palabras clave para el buscador de /servicios. */
  tags: string[];
}

export const projects: CaseStudy[] = [
  {
    name: "Altralum",
    description: "E-commerce de iluminación y lámparas industriales.",
    stack: ["Next.js", "Supabase", "Vercel"],
    image: "/images/portafolio/altralum.png",
    url: "https://altralum.com/",
    niches: ["ecommerce"],
    projectType: "E-commerce",
    statusBadge: "Proyecto en vivo",
    tags: ["tienda", "catálogo", "iluminación", "productos", "carrito", "comercio"],
  },
  {
    name: "KingQuinelas",
    description:
      "Plataforma interactiva de quinielas deportivas de la Liga MX en tiempo real.",
    stack: ["Next.js", "Supabase", "WebSockets"],
    image: "/images/portafolio/kingquinelas.png",
    url: "https://www.kingquinelas.online/",
    niches: ["plataformas"],
    projectType: "Plataforma en Tiempo Real",
    statusBadge: "Proyecto en vivo",
    tags: ["deportes", "quinielas", "tiempo real", "usuarios", "app web", "dashboard"],
  },
  {
    name: "FinanzasDMS",
    description: "Plataforma Fintech para gestión de finanzas e inversiones.",
    stack: ["React", "NestJS"],
    image: "/images/portafolio/finanzasdms.png",
    url: "https://finanzasdms.com/",
    niches: ["finanzas", "plataformas"],
    projectType: "Plataforma Fintech",
    statusBadge: "Proyecto en vivo",
    tags: ["finanzas", "inversiones", "fintech", "asesores", "dashboard"],
  },
  {
    name: "Gabrielle Camera",
    description: "Portafolio visual e interactivo de fotografía profesional.",
    stack: ["Portafolio", "Fotografía"],
    image: "/images/portafolio/portafoliofotografico.png",
    url: "https://gabriellecamera.netlify.app/",
    niches: ["creativos"],
    projectType: "Portafolio",
    statusBadge: "Proyecto en vivo",
    tags: ["fotografía", "fotógrafo", "creativos", "galería", "portafolio"],
  },
];

export const upcomingProjects: Project[] = [
  {
    name: "Silgames",
    description: "Plataforma de juegos de estrategia en línea.",
    stack: ["Go", "PostgreSQL", "Next.js"],
    illustration: "/images/ilustraciones/control.webp",
  },
  {
    name: "DigiTutos",
    description:
      "Plataforma web educativa para el canal de tutoriales de tecnología en YouTube.",
    stack: ["Educación", "YouTube"],
    illustration: "/images/ilustraciones/laptop-video.webp",
  },
];
