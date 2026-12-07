"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { categories } from "@/data/packages";
import { slugify, type AdminModule, type AdminPackage, type PackageInput } from "@/lib/admin/types";
import { formatMXN } from "@/lib/format";
import { paymentText, priceLabel } from "@/lib/packageText";
import { Badge, buttonClass, Drawer, ErrorMessage, Field, inputClass, Toggle, useAdminApi } from "./ui";

const categoryLabel = Object.fromEntries(categories.map((c) => [c.id, c.label]));

const emptyPackage: PackageInput = {
  slug: "",
  tier: 1,
  name: "",
  category: "arranque",
  tagline: "",
  price: 0,
  priceSuffix: "",
  designPrice: 0,
  deliverySummary: "",
  delivery: { launch: "", full: "" },
  financing: { depositRate: 0.4, termMonths: [] },
  features: [],
  includedModules: [],
  limitNote: "",
  featuredOnHome: false,
  popular: false,
  sortOrder: -1,
  isActive: true,
};

type ModuleOption = Pick<AdminModule, "id" | "name" | "isActive">;

export function PackagesManager({ packages, modules }: { packages: AdminPackage[]; modules: ModuleOption[] }) {
  const { call, pending, error } = useAdminApi();
  const [editing, setEditing] = useState<AdminPackage | "new" | null>(null);

  const patch = (id: string, body: Partial<PackageInput> | { move: "up" | "down" }) =>
    call(`/api/admin/packages/${encodeURIComponent(id)}`, "PATCH", body);
  const remove = async (pkg: AdminPackage) => {
    if (!window.confirm(`¿Eliminar el paquete "${pkg.name}"? Considera mejor desactivarlo.`)) return;
    await call(`/api/admin/packages/${encodeURIComponent(pkg.id)}`, "DELETE");
  };
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Paquetes</h1>
          <p className="mt-1 text-sm text-slate-400">Precios y contenido de /paquetes, el Home y el cotizador.</p>
        </div>
        <button type="button" onClick={() => setEditing("new")} className={buttonClass.primary}>
          <Plus className="size-4" />
          Nuevo paquete
        </button>
      </header>

      <ErrorMessage message={error} />

      <ul className="space-y-3">
        {packages.map((pkg, i) => (
          <li
            key={pkg.id}
            className={`glass-card flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center ${pkg.isActive ? "" : "opacity-60"}`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Nivel {pkg.tier}</span>
                <h2 className="font-semibold text-white">{pkg.name}</h2>
                <Badge tone="blue">{categoryLabel[pkg.category] ?? pkg.category}</Badge>
                {pkg.popular && <Badge tone="peach">Más popular</Badge>}
              </div>
              <p className="mt-1 text-sm">
                <span className="font-bold text-peach">{priceLabel(pkg.price, pkg.priceSuffix)}</span>
                <span className="text-slate-500"> · Diseño: </span>
                <span className="text-slate-300">{pkg.designPrice === null ? "Incluido" : formatMXN(pkg.designPrice)}</span>
                <span className="text-slate-500"> · {pkg.deliverySummary}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Toggle label="Home" checked={pkg.featuredOnHome} disabled={pending} onChange={(v) => patch(pkg.id, { featuredOnHome: v })} />
              <Toggle label="Popular" checked={pkg.popular} disabled={pending} onChange={(v) => patch(pkg.id, { popular: v })} />
              <Toggle label="Activo" checked={pkg.isActive} disabled={pending} onChange={(v) => patch(pkg.id, { isActive: v })} />
              <div className="flex gap-1.5">
                <button type="button" aria-label="Subir" disabled={pending || i === 0} onClick={() => patch(pkg.id, { move: "up" })} className={buttonClass.icon}>
                  <ArrowUp className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Bajar"
                  disabled={pending || i === packages.length - 1}
                  onClick={() => patch(pkg.id, { move: "down" })}
                  className={buttonClass.icon}
                >
                  <ArrowDown className="size-4" />
                </button>
                <button type="button" aria-label="Editar" onClick={() => setEditing(pkg)} className={buttonClass.icon}>
                  <Pencil className="size-4" />
                </button>
                <button type="button" aria-label="Eliminar" disabled={pending} onClick={() => remove(pkg)} className={buttonClass.icon}>
                  <Trash2 className="size-4 text-red-300" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Nuevo paquete" : `Editar: ${editing?.name ?? ""}`}
        wide
      >
        {editing !== null && (
          <PackageForm
            key={editing === "new" ? "new" : editing.id}
            pkg={editing === "new" ? null : editing}
            modules={modules}
            onDone={() => setEditing(null)}
          />
        )}
      </Drawer>
    </div>
  );
}

function PackageForm({ pkg, modules, onDone }: { pkg: AdminPackage | null; modules: ModuleOption[]; onDone: () => void }) {
  const { call, pending, error } = useAdminApi();
  const [form, setForm] = useState<PackageInput>(() => {
    if (!pkg) return emptyPackage;
    const { id: _id, updatedAt: _updatedAt, ...input } = pkg;
    void _id;
    void _updatedAt;
    return input;
  });
  const [monthsText, setMonthsText] = useState(form.financing.termMonths.join(", "));

  const set = <K extends keyof PackageInput>(key: K, value: PackageInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const termMonths = monthsText
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);
  const monthsValid = termMonths.every((m) => Number.isInteger(m) && m >= 1 && m <= 36);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = { ...form, financing: { ...form.financing, termMonths } };
    const done = pkg
      ? await call(`/api/admin/packages/${encodeURIComponent(pkg.id)}`, "PATCH", body)
      : await call("/api/admin/packages", "POST", body);
    if (done) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre">
          <input
            required
            value={form.name}
            onChange={(e) => {
              set("name", e.target.value);
              if (!pkg) set("slug", slugify(e.target.value));
            }}
            className={inputClass}
          />
        </Field>
        <Field label="Slug" hint={pkg ? "Cambiarlo rompe enlaces existentes a /cotizador?plan=…" : "Se usa en /cotizador?plan=…"}>
          <input required value={form.slug} onChange={(e) => set("slug", slugify(e.target.value))} className={inputClass} />
        </Field>
        <Field label="Nivel (tier)">
          <input type="number" min={1} max={99} required value={form.tier} onChange={(e) => set("tier", Number(e.target.value))} className={inputClass} />
        </Field>
        <Field label="Categoría">
          <select value={form.category} onChange={(e) => set("category", e.target.value as PackageInput["category"])} className={inputClass}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Tagline" hint="Resumen de una línea (cotizador).">
        <input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} className={inputClass} />
      </Field>

      <fieldset className="grid gap-4 rounded-xl border border-slate-border/60 p-4 sm:grid-cols-3">
        <legend className="px-1 text-sm font-medium text-slate-300">Precio</legend>
        <Field label="Precio (MXN)">
          <input type="number" min={0} required value={form.price} onChange={(e) => set("price", Number(e.target.value))} className={inputClass} />
        </Field>
        <Field label="Sufijo">
          <select value={form.priceSuffix} onChange={(e) => set("priceSuffix", e.target.value)} className={inputClass}>
            <option value="">Sin sufijo</option>
            <option value="+">+ (precio mínimo)</option>
          </select>
        </Field>
        <Field label="Propuesta UI/UX">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              disabled={form.designPrice === null}
              value={form.designPrice ?? ""}
              onChange={(e) => set("designPrice", Number(e.target.value))}
              className={inputClass}
            />
            <label className="flex shrink-0 items-center gap-1.5 text-xs text-slate-400">
              <input
                type="checkbox"
                checked={form.designPrice === null}
                onChange={(e) => set("designPrice", e.target.checked ? null : 0)}
                className="accent-[#2E4C9D]"
              />
              Incluida
            </label>
          </div>
        </Field>
        <p className="text-xs text-slate-500 sm:col-span-3">
          Etiqueta generada: <strong className="text-peach">{priceLabel(form.price || 0, form.priceSuffix)}</strong>
        </p>
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl border border-slate-border/60 p-4 sm:grid-cols-3">
        <legend className="px-1 text-sm font-medium text-slate-300">Entrega</legend>
        <Field label="Resumen" hint='Ej. "En línea en 3 a 4 semanas"'>
          <input required value={form.deliverySummary} onChange={(e) => set("deliverySummary", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Versión funcional" hint="Opcional: solo en entregas por fases.">
          <input
            value={form.delivery.launch}
            onChange={(e) => set("delivery", { ...form.delivery, launch: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Entrega completa">
          <input
            required
            value={form.delivery.full}
            onChange={(e) => set("delivery", { ...form.delivery, full: e.target.value })}
            className={inputClass}
          />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl border border-slate-border/60 p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium text-slate-300">Financiamiento</legend>
        <Field label="Anticipo (%)">
          <input
            type="number"
            min={1}
            max={99}
            required
            value={Math.round(form.financing.depositRate * 100)}
            onChange={(e) => set("financing", { ...form.financing, depositRate: Number(e.target.value) / 100 })}
            className={inputClass}
          />
        </Field>
        <Field label="Plazos disponibles (meses)" hint="Ej. 2, 3, 4. Vacío = 2 pagos (anticipo + pago al entregar).">
          <input value={monthsText} onChange={(e) => setMonthsText(e.target.value)} className={inputClass} placeholder="1, 2, 3" />
        </Field>
        <p className="text-xs text-slate-500 sm:col-span-2">
          Forma de pago generada:{" "}
          <strong className="text-slate-300">
            {monthsValid ? paymentText({ depositRate: form.financing.depositRate, termMonths }) : "plazos no válidos (enteros de 1 a 36)"}
          </strong>
        </p>
      </fieldset>

      <Field label="Beneficios">
        <ListEditor values={form.features} onChange={(v) => set("features", v)} />
      </Field>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-300">Módulos incluidos ($0 en el cotizador)</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {modules.map((m) => (
            <label key={m.id} className={`flex items-center gap-2 text-sm ${m.isActive ? "text-slate-300" : "text-slate-500"}`}>
              <input
                type="checkbox"
                checked={form.includedModules.includes(m.id)}
                onChange={(e) =>
                  set(
                    "includedModules",
                    e.target.checked ? [...form.includedModules, m.id] : form.includedModules.filter((id) => id !== m.id),
                  )
                }
                className="size-4 accent-[#2E4C9D]"
              />
              {m.name}
              {!m.isActive && <span className="text-xs">(inactivo)</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nota de límite" hint="Lo que el paquete no incluye.">
          <input value={form.limitNote} onChange={(e) => set("limitNote", e.target.value)} className={inputClass} />
        </Field>
        <Field label="Orden" hint="Menor = primero. Vacío = al final.">
          <input
            type="number"
            min={0}
            value={form.sortOrder < 0 ? "" : form.sortOrder}
            onChange={(e) => set("sortOrder", e.target.value === "" ? -1 : Number(e.target.value))}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="flex flex-wrap gap-6">
        <Toggle label="Activo" checked={form.isActive} onChange={(v) => set("isActive", v)} />
        <Toggle label="Destacado en Home" checked={form.featuredOnHome} onChange={(v) => set("featuredOnHome", v)} />
        <Toggle label="Más popular" checked={form.popular} onChange={(v) => set("popular", v)} />
      </div>

      <ErrorMessage message={error} />
      <div className="flex justify-end gap-3 border-t border-slate-border/60 pt-5">
        <button type="button" onClick={onDone} className={buttonClass.ghost}>
          Cancelar
        </button>
        <button type="submit" disabled={pending || !monthsValid} className={buttonClass.primary}>
          {pending ? "Guardando…" : pkg ? "Guardar cambios" : "Crear paquete"}
        </button>
      </div>
    </form>
  );
}

/** Lista de textos editable: agregar, quitar y reordenar. */
function ListEditor({ values, onChange }: { values: string[]; onChange: (values: string[]) => void }) {
  const update = (i: number, value: string) => onChange(values.map((v, j) => (j === i ? value : v)));
  const swap = (i: number, j: number) => {
    const next = [...values];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {values.map((value, i) => (
        <div key={i} className="flex gap-1.5">
          <input aria-label={`Beneficio ${i + 1}`} value={value} onChange={(e) => update(i, e.target.value)} className={inputClass} />
          <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => swap(i, i - 1)} className={buttonClass.icon}>
            <ArrowUp className="size-4" />
          </button>
          <button type="button" aria-label="Bajar" disabled={i === values.length - 1} onClick={() => swap(i, i + 1)} className={buttonClass.icon}>
            <ArrowDown className="size-4" />
          </button>
          <button type="button" aria-label="Quitar" onClick={() => onChange(values.filter((_, j) => j !== i))} className={buttonClass.icon}>
            <X className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...values, ""])} className={buttonClass.ghost}>
        <Plus className="size-4" />
        Agregar beneficio
      </button>
    </div>
  );
}
