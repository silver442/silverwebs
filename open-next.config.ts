import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Sitio estático: las páginas prerenderizadas se sirven desde Workers Static Assets
// (caché de solo lectura, sin R2/KV). El contenido se actualiza con cada deploy.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
