import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  /* config options here */
  // AGENTS.md vive fuera del proyecto (carpeta superior); evita que `next dev` lo regenere aquí.
  agentRules: false,
  // Cloudflare Workers (plan Free) no incluye el optimizador de imágenes de Next.
  images: {
    unoptimized: true,
    // Imágenes subidas desde /admin al bucket R2 (dominio de NEXT_PUBLIC_MEDIA_URL).
    remotePatterns: [{ protocol: "https", hostname: "media.silverwebs.dev" }],
  },
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// En `next dev`, expone los bindings locales de Wrangler (D1, R2) a getCloudflareContext().
initOpenNextCloudflareForDev();
