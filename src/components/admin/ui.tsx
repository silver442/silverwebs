"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

/** Piezas de interfaz del panel /admin (sin dependencias externas). */

export const inputClass =
  "w-full rounded-lg border border-slate-border bg-obsidian px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-neon-blue focus:outline-none disabled:opacity-50";

export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-peach px-4 py-2 text-sm font-bold text-obsidian transition hover:bg-peach/90 disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-border px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-neon-blue hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-red-400/40 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50",
  icon: "inline-flex size-8 items-center justify-center rounded-lg border border-slate-border text-slate-300 transition hover:border-neon-blue hover:text-white disabled:cursor-not-allowed disabled:opacity-30",
};

export function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1.5 block font-medium text-slate-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 text-xs text-slate-300 disabled:opacity-50"
    >
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? "bg-neon-blue" : "bg-slate-border"}`}
      >
        <span
          className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${checked ? "left-[18px]" : "left-0.5"}`}
        />
      </span>
      {label}
    </button>
  );
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: keyof typeof badgeTones }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${badgeTones[tone]}`}>
      {children}
    </span>
  );
}

const badgeTones = {
  slate: "bg-slate-500/10 text-slate-300 ring-slate-500/30",
  blue: "bg-neon-blue/15 text-[#8fb8ff] ring-neon-blue/40",
  peach: "bg-peach/10 text-peach ring-peach/40",
  green: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/30",
  red: "bg-red-400/10 text-red-300 ring-red-400/30",
  mauve: "bg-mauve/20 text-[#d9a9c0] ring-mauve",
};

export function ErrorMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-300">
      {message}
    </p>
  );
}

/**
 * Panel lateral (escritorio) / pantalla completa (móvil). Cierra con Escape o clic fuera.
 * Va en un portal: dentro de `.glass-card` (backdrop-filter) un `fixed` quedaría encerrado en la tarjeta.
 */
export function Drawer({
  open,
  onClose,
  title,
  wide = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Cerrar" onClick={onClose} className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex h-full w-full flex-col border-l border-slate-border bg-surface shadow-2xl ${wide ? "max-w-3xl" : "max-w-xl"}`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-border px-5 py-4">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className={buttonClass.icon}>
            <X className="size-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </section>
    </div>,
    document.body,
  );
}

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Llama a /api/admin/** y, si todo sale bien, refresca los datos del servidor. Una
 * respuesta 401 (sesión vencida) manda al login.
 */
export function useAdminApi() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const call = useCallback(
    async <T = unknown,>(url: string, method: string, body?: unknown): Promise<T | null> => {
      setPending(true);
      setError(null);
      try {
        const res = await fetch(url, {
          method,
          headers: body instanceof FormData || body === undefined ? undefined : { "Content-Type": "application/json" },
          body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
        });
        if (res.status === 401) {
          router.replace("/admin/login");
          return null;
        }
        const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
        if (!res.ok || !json?.ok) {
          setError(json && !json.ok ? json.error : `Error ${res.status}`);
          return null;
        }
        router.refresh();
        return json.data;
      } catch {
        setError("No se pudo conectar con el servidor.");
        return null;
      } finally {
        setPending(false);
      }
    },
    [router],
  );

  return { call, pending, error, setError };
}

/** Miniatura de imagen (admite blob: de la vista previa y URLs de cualquier dominio). */
export function Thumb({ src, alt = "", className = "" }: { src?: string; alt?: string; className?: string }) {
  if (!src) {
    return <span className={`flex items-center justify-center bg-midnight text-[10px] text-slate-600 ${className}`}>Sin imagen</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element -- miniaturas del panel privado, sin optimización
  return <img src={src} alt={alt} className={`object-cover ${className}`} loading="lazy" />;
}
