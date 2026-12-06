"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

/** Cabecera compacta de catálogo: deja que las cards empiecen en el primer pantallazo. */
export function CatalogHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="mx-auto max-w-7xl border-b border-slate-border/30 pb-6 pt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-peach">{eyebrow}</p>
      <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
      <p className="mt-1.5 text-sm text-slate-400 sm:text-base">{description}</p>
    </header>
  );
}

/** Bloque del sidebar con título; los bloques se separan con una línea fina. */
export function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title} className="border-t border-slate-border/40 py-4 first:border-t-0 first:pt-0">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-mauve">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

/** Opción de filtro con input nativo (radio o checkbox) y contador de resultados. */
export function FilterOption({
  type,
  name,
  checked,
  onChange,
  label,
  count,
}: {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  count: number;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-sm transition hover:text-white ${
        checked ? "font-semibold text-white" : "text-slate-300"
      }`}
    >
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 accent-peach focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue"
      />
      <span className="flex-1">{label}</span>
      <span className="text-xs font-normal tabular-nums text-slate-500">{count}</span>
    </label>
  );
}

/** Chip de un filtro activo que se quita con un clic. */
export function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Quitar filtro ${label}`}
      className="inline-flex items-center gap-1 rounded-full border border-neon-blue/70 bg-royal/40 py-1 pl-3 pr-2 text-xs font-semibold text-white transition hover:border-peach focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-blue"
    >
      {label}
      <X aria-hidden="true" className="size-3.5 text-peach" />
    </button>
  );
}

const DESKTOP_QUERY = "(min-width: 1024px)";

/**
 * Layout de catálogo: filtros en un sidebar fijo a la izquierda (desde `lg`) o en un drawer
 * en móvil, y a la derecha una barra de herramientas de una fila sobre el grid.
 */
export function CatalogShell({
  filters,
  activeCount,
  resultCount,
  toolbarStart,
  toolbarEnd,
  children,
}: {
  filters: React.ReactNode;
  activeCount: number;
  resultCount: number;
  toolbarStart: React.ReactNode;
  toolbarEnd: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.showModal();
    // Si la ventana crece hasta escritorio, el sidebar ya está visible: cierra el drawer.
    const media = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => media.matches && dialogRef.current?.close();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [open]);

  const close = () => dialogRef.current?.close();

  return (
    <div className="mt-6 grid items-start gap-8 lg:grid-cols-[260px_1fr]">
      <aside aria-label="Filtros" className="sticky top-24 hidden lg:block">
        {filters}
      </aside>

      <dialog
        ref={dialogRef}
        aria-label="Filtros"
        onClose={() => setOpen(false)}
        // Un clic fuera del panel cae sobre el propio <dialog> (su backdrop).
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 h-dvh max-h-none w-[85vw] max-w-xs border-r border-slate-border/60 bg-abyss p-0 text-slate-100 backdrop:bg-black/60 motion-safe:transition-transform motion-safe:duration-300 starting:open:-translate-x-full"
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-slate-border/40 px-5 py-4">
              <p className="font-semibold text-white">Filtros</p>
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar filtros"
                className="rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{filters}</div>
            <div className="border-t border-slate-border/40 p-4">
              <button
                type="button"
                onClick={close}
                className="w-full rounded-xl bg-peach px-5 py-3 text-sm font-bold text-obsidian transition hover:bg-peach/90"
              >
                {resultCount === 0
                  ? "Ver resultados"
                  : `Ver ${resultCount} ${resultCount === 1 ? "resultado" : "resultados"}`}
              </button>
            </div>
          </div>
        )}
      </dialog>

      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex grow basis-full flex-wrap items-center gap-2 sm:basis-0 sm:gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-border bg-surface px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-neon-blue lg:hidden"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4 text-glow" />
              Filtros
              {activeCount > 0 && (
                <span className="rounded-full bg-peach px-1.5 text-xs font-bold text-obsidian">
                  <span className="sr-only">(activos: </span>
                  {activeCount}
                  <span className="sr-only">)</span>
                </span>
              )}
            </button>
            {toolbarStart}
          </div>
          <div className="flex flex-wrap items-center gap-3">{toolbarEnd}</div>
        </div>
        {children}
      </div>
    </div>
  );
}
