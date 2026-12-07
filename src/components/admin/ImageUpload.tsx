"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Loader2 } from "lucide-react";
import { ErrorMessage, inputClass, Thumb } from "./ui";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Imagen de un proyecto: arrastrar y soltar o elegir archivo (se sube a R2 al instante,
 * con vista previa local), o pegar una URL a mano.
 */
export function ImageUpload({
  value,
  onChange,
  nameHint,
}: {
  value: string;
  onChange: (url: string) => void;
  /** Base del nombre del archivo en R2 (p. ej. el slug del proyecto). */
  nameHint: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const upload = async (file: File) => {
    setError(null);
    if (!ACCEPTED.includes(file.type)) return setError("Formato no permitido: usa JPG, PNG, WebP o AVIF.");
    if (file.size > MAX_BYTES) return setError("La imagen supera los 5 MB.");

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("name", nameHint);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const json = (await res.json().catch(() => null)) as { ok: boolean; data?: { url: string }; error?: string } | null;
      if (!res.ok || !json?.ok || !json.data) {
        setError(json?.error ?? `Error ${res.status} al subir la imagen.`);
        setPreview(null);
        return;
      }
      onChange(json.data.url);
    } catch {
      setError("No se pudo subir la imagen.");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) void upload(file);
        }}
        className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-4 transition sm:flex-row ${
          dragging ? "border-peach bg-peach/5" : "border-slate-border"
        }`}
      >
        <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg">
          <Thumb src={preview ?? value} className="h-full w-full" />
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-obsidian/70">
              <Loader2 className="size-5 animate-spin text-peach" />
            </span>
          )}
        </div>
        <div className="text-center text-sm text-slate-400 sm:text-left">
          <p>Arrastra una imagen aquí o</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="mt-1 inline-flex items-center gap-1.5 font-semibold text-peach hover:text-peach/80"
          >
            <ImageUp className="size-4" />
            elige un archivo
          </button>
          <p className="mt-1 text-xs text-slate-500">JPG, PNG, WebP o AVIF · máx. 5 MB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = "";
          }}
        />
      </div>
      <input
        aria-label="URL de la imagen"
        value={value}
        onChange={(e) => {
          setPreview(null);
          onChange(e.target.value);
        }}
        placeholder="…o pega la URL de la imagen (https://… o /images/…)"
        className={inputClass}
      />
      <ErrorMessage message={error} />
    </div>
  );
}
