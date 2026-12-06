import type { MetadataRoute } from "next";
import { PRODUCTION_URL, siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // Sólo se indexa el dominio oficial; previews (*.workers.dev) y entornos locales, no.
  if (siteConfig.url !== PRODUCTION_URL) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
