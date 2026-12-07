import type { MetadataRoute } from "next";
import { PRODUCTION_URL, siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // Sólo se indexa el dominio oficial; previews (*.workers.dev) y entornos locales, no.
  if (siteConfig.url !== PRODUCTION_URL) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    // /api/ ya cubre /api/admin; se lista explícito por claridad junto con el panel privado.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/api/admin", "/admin"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
