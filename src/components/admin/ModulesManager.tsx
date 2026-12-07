"use client";

import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import type { AdminModule, AdminModulePrice, AdminPackage } from "@/lib/admin/types";
import { buttonClass, ErrorMessage, Field, inputClass, Toggle, useAdminApi } from "./ui";

type PackageOption = Pick<AdminPackage, "slug" | "name" | "tier" | "includedModules" | "isActive">;
type PriceKind = "unavailable" | AdminModulePrice["kind"];

export function ModulesManager({ modules, packages }: { modules: AdminModule[]; packages: PackageOption[] }) {
  const [creating, setCreating] = useState(false);
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Módulos del Cotizador</h1>
          <p className="mt-1 text-sm text-slate-400">
            Extras del paso 3 de /cotizador y su precio en cada paquete. Los módulos incluidos se marcan en cada paquete.
          </p>
        </div>
        <button type="button" onClick={() => setCreating((v) => !v)} className={buttonClass.primary}>
          <Plus className="size-4" />
          Nuevo módulo
        </button>
      </header>

      {creating && <NewModuleForm onDone={() => setCreating(false)} />}

      <div className="glass-card overflow-hidden rounded-2xl">
        <ul className="divide-y divide-slate-border/50">
          {modules.map((module) => (
            <ModuleRow key={`${module.id}-${module.updatedAt}`} module={module} packages={packages} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function NewModuleForm({ onDone }: { onDone: () => void }) {
  const { call, pending, error } = useAdminApi();
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await call("/api/admin/modules", "POST", { id, name, description, prices: {}, isActive: true })) onDone();
  };

  return (
    <form onSubmit={submit} className="glass-card grid gap-4 rounded-2xl p-5 sm:grid-cols-3">
      <Field label="Id" hint="Fijo; p. ej. reservas. Letras, números y guiones.">
        <input required value={id} onChange={(e) => setId(e.target.value.replace(/[^a-zA-Z0-9-]/g, ""))} className={inputClass} />
      </Field>
      <Field label="Nombre">
        <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Descripción">
        <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
      </Field>
      <div className="flex flex-wrap items-center justify-end gap-3 sm:col-span-3">
        <ErrorMessage message={error} />
        <button type="button" onClick={onDone} className={buttonClass.ghost}>
          Cancelar
        </button>
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Creando…" : "Crear módulo"}
        </button>
      </div>
    </form>
  );
}

function ModuleRow({ module, packages }: { module: AdminModule; packages: PackageOption[] }) {
  const { call, pending, error } = useAdminApi();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(module.name);
  const [description, setDescription] = useState(module.description);
  const [prices, setPrices] = useState(module.prices);

  const dirty =
    name !== module.name || description !== module.description || JSON.stringify(prices) !== JSON.stringify(module.prices);
  const priced = Object.values(prices).filter((p) => p.kind === "price").length;
  const includedIn = packages.filter((p) => p.includedModules.includes(module.id)).length;

  const save = () => call("/api/admin/modules", "PATCH", { id: module.id, name, description, prices });
  const remove = async () => {
    if (!window.confirm(`¿Eliminar el módulo "${module.name}"? Considera mejor desactivarlo.`)) return;
    await call(`/api/admin/modules?id=${encodeURIComponent(module.id)}`, "DELETE");
  };

  const setKind = (slug: string, kind: PriceKind) =>
    setPrices((current) => {
      const next = { ...current };
      if (kind === "unavailable") delete next[slug];
      else if (kind === "price") next[slug] = { kind: "price", amount: 0 };
      else next[slug] = { kind: "locked", upgradeTo: packages.find((p) => p.slug !== slug)?.slug ?? slug };
      return next;
    });
  const update = (slug: string, value: AdminModulePrice) => setPrices((current) => ({ ...current, [slug]: value }));

  return (
    <li className={module.isActive ? "" : "opacity-60"}>
      <div className="grid items-center gap-3 p-4 lg:grid-cols-[1fr_1.4fr_auto]">
        <div className="min-w-0">
          <input aria-label="Nombre" value={name} onChange={(e) => setName(e.target.value)} className={`${inputClass} font-medium`} />
          <p className="mt-1 text-xs text-slate-500">
            <code>{module.id}</code> · con precio en {priced} · incluido en {includedIn}
          </p>
        </div>
        <input
          aria-label="Descripción"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción (opcional)"
          className={inputClass}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Toggle
            label="Activo"
            checked={module.isActive}
            disabled={pending}
            onChange={(v) => call("/api/admin/modules", "PATCH", { id: module.id, isActive: v })}
          />
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={buttonClass.ghost}>
            Precios
            <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
          </button>
          <button type="button" onClick={save} disabled={pending || !dirty} className={buttonClass.primary}>
            {pending ? "…" : "Guardar"}
          </button>
          <button type="button" aria-label="Eliminar" onClick={remove} disabled={pending} className={buttonClass.icon}>
            <Trash2 className="size-4 text-red-300" />
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 pb-3">
          <ErrorMessage message={error} />
        </div>
      )}

      {open && (
        <div className="overflow-x-auto border-t border-slate-border/50 bg-midnight/40 px-4 py-3">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Paquete</th>
                <th className="py-2 pr-3 font-medium">Disponibilidad</th>
                <th className="py-2 font-medium">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-border/30">
              {packages.map((pkg) => {
                const price = prices[pkg.slug];
                const included = pkg.includedModules.includes(module.id);
                return (
                  <tr key={pkg.slug}>
                    <td className="py-2 pr-3 text-slate-300">
                      <span className="text-xs text-slate-500">N{pkg.tier}</span> {pkg.name}
                    </td>
                    <td className="py-2 pr-3">
                      {included ? (
                        <span className="text-xs font-semibold text-emerald-300">Incluido en el paquete ($0)</span>
                      ) : (
                        <select
                          aria-label={`Disponibilidad en ${pkg.name}`}
                          value={price?.kind ?? "unavailable"}
                          onChange={(e) => setKind(pkg.slug, e.target.value as PriceKind)}
                          className={`${inputClass} py-1.5`}
                        >
                          <option value="unavailable">No disponible</option>
                          <option value="price">Con precio</option>
                          <option value="locked">Requiere subir de paquete</option>
                        </select>
                      )}
                    </td>
                    <td className="py-2">
                      {!included && price?.kind === "price" && (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Precio en ${pkg.name}`}
                            value={price.amount}
                            onChange={(e) => update(pkg.slug, { ...price, amount: Number(e.target.value) })}
                            className={`${inputClass} w-28 py-1.5`}
                          />
                          <input
                            aria-label={`Nota en ${pkg.name}`}
                            value={price.note ?? ""}
                            placeholder="Nota (opcional)"
                            onChange={(e) =>
                              update(pkg.slug, e.target.value ? { ...price, note: e.target.value } : { kind: "price", amount: price.amount })
                            }
                            className={`${inputClass} py-1.5`}
                          />
                        </div>
                      )}
                      {!included && price?.kind === "locked" && (
                        <select
                          aria-label={`Paquete requerido desde ${pkg.name}`}
                          value={price.upgradeTo}
                          onChange={(e) => update(pkg.slug, { kind: "locked", upgradeTo: e.target.value })}
                          className={`${inputClass} py-1.5`}
                        >
                          {packages
                            .filter((p) => p.slug !== pkg.slug)
                            .map((p) => (
                              <option key={p.slug} value={p.slug}>
                                Subir a {p.name}
                              </option>
                            ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </li>
  );
}
