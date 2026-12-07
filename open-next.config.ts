import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Los shells prerenderizados se sirven desde Workers Static Assets (caché de solo lectura,
// sin R2/KV) y se actualizan con cada deploy.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  // Desactivada: la interceptación devuelve el shell prerenderizado sin ejecutar los huecos
  // dinámicos (PPR), así que /, /paquetes, /servicios y /cotizador nunca leerían de D1.
  enableCacheInterception: false,
});
