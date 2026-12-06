/** Dominio de producción; cualquier otra URL se trata como preview o local. */
export const PRODUCTION_URL = "https://silverwebs.dev";

/**
 * URL pública del sitio. Acepta el valor con o sin protocolo y, si falta,
 * usa el dominio oficial (o localhost en desarrollo).
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return process.env.NODE_ENV === "development" ? "http://localhost:3000" : PRODUCTION_URL;
  }
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, "");
}

export const siteConfig = {
  name: "SilverWebs",
  owner: "Silvestre",
  description:
    "Estudio de desarrollo web en Nuevo León con atención nacional e internacional: sitios, e-commerce, sistemas de reservas y plataformas a la medida para PyMEs, con código 100% tuyo y sin comisiones ocultas.",
  url: resolveSiteUrl(),
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  logo: "/images/bannerSilverWebs.png",
  profilePhoto: "/images/foto_perfil_silverWebs.webp",
  social: {
    facebook: "https://www.facebook.com/silverweboficial",
    linkedin: "https://www.linkedin.com/in/silvestre-hernandez-822240244/",
  },
} as const;

export const navLinks = [
  { label: "Servicios", href: "/servicios" },
  { label: "Paquetes", href: "/paquetes" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contacto", href: "/#contacto" },
] as const;
