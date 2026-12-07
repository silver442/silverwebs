import { withAdmin } from "@/lib/auth/admin";
import { fail, ok } from "@/lib/admin/http";
import { slugify } from "@/lib/admin/types";
import { getMedia, mediaUrl } from "@/lib/db/client";

const MAX_BYTES = 5 * 1024 * 1024;

const FORMATS: Record<string, { ext: string; matches: (b: Uint8Array) => boolean }> = {
  "image/jpeg": { ext: "jpg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/webp": { ext: "webp", matches: (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP" },
  "image/avif": { ext: "avif", matches: (b) => ascii(b, 4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(b, 8, 12)) },
};

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.subarray(start, end));
}

/**
 * Sube una imagen al bucket R2 y devuelve su URL pública.
 * `multipart/form-data` con `file` y, opcional, `name` (base del nombre del archivo).
 */
export const POST = withAdmin(async (request: Request) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Envía la imagen como multipart/form-data.");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "Falta el archivo (campo `file`).");
  const format = FORMATS[file.type];
  if (!format) return fail(415, "Formato no permitido: usa JPG, PNG, WebP o AVIF.");
  if (file.size === 0) return fail(400, "El archivo está vacío.");
  if (file.size > MAX_BYTES) return fail(413, "La imagen supera los 5 MB.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  // El tipo lo declara el navegador; se confirma con la firma binaria del archivo.
  if (!format.matches(bytes)) return fail(415, "El contenido no corresponde a una imagen válida.");

  const media = await getMedia();
  if (!media) return fail(503, "El almacenamiento de imágenes no está disponible.");

  const rawName = form.get("name");
  const baseName =
    slugify(typeof rawName === "string" && rawName ? rawName : file.name.replace(/\.[^.]+$/, "")) || "imagen";
  const key = `projects/${Date.now()}-${baseName}.${format.ext}`;

  try {
    await media.put(key, bytes, {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
    });
  } catch (error) {
    console.error("R2 (upload):", error);
    return fail(502, "No se pudo guardar la imagen.");
  }

  return ok({ key, url: mediaUrl(key) }, 201);
});
