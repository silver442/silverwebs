import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Las páginas prerenderizadas se sirven desde Workers Static Assets (caché de solo lectura,
// sin R2/KV) y se actualizan con cada deploy.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  // Sirve directo las páginas prerenderizadas (blog, legales). Las rutas que leen D1 o la
  // sesión son dinámicas (sin Cache Components / PPR) y siempre pasan por el servidor.
  enableCacheInterception: true,
});
