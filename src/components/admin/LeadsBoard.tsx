"use client";

import { useMemo, useState } from "react";
import { Mail, MessageCircle, Trash2 } from "lucide-react";
import { LEAD_STATUSES, type Lead, type LeadStatus, type LeadType } from "@/lib/admin/types";
import { formatMXN } from "@/lib/format";
import type { QuoteResult } from "@/lib/quote";
import { Badge, buttonClass, Drawer, ErrorMessage, Field, inputClass, useAdminApi } from "./ui";

const statusTone: Record<LeadStatus, "peach" | "blue" | "mauve" | "green" | "slate"> = {
  nuevo: "peach",
  contactado: "blue",
  "en-negociacion": "mauve",
  ganado: "green",
  perdido: "slate",
};

const statusLabel = Object.fromEntries(LEAD_STATUSES.map((s) => [s.id, s.label])) as Record<LeadStatus, string>;

const dateFormat = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" });

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

/** Datos guardados por /api/contact en `payload_json`. */
interface QuotePayload {
  negocio?: string;
  input?: { needsDesign?: boolean; months?: number; frequency?: string };
  result?: Partial<QuoteResult>;
}

export function LeadsBoard({ leads, packageNames }: { leads: Lead[]; packageNames: Record<string, string> }) {
  const [status, setStatus] = useState<LeadStatus | "todos">("todos");
  const [type, setType] = useState<LeadType | "todos">("todos");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(
    () => leads.filter((l) => (status === "todos" || l.status === status) && (type === "todos" || l.type === type)),
    [leads, status, type],
  );
  const open = leads.find((l) => l.id === openId) ?? null;

  return (
    <section className="glass-card rounded-2xl">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-border/60 p-4 sm:p-5">
        <h2 className="mr-auto text-base font-semibold text-white">
          Leads <span className="text-sm font-normal text-slate-500">({filtered.length})</span>
        </h2>
        <select
          aria-label="Filtrar por estado"
          value={status}
          onChange={(e) => setStatus(e.target.value as LeadStatus | "todos")}
          className={`${inputClass} sm:w-auto`}
        >
          <option value="todos">Todos los estados</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por tipo"
          value={type}
          onChange={(e) => setType(e.target.value as LeadType | "todos")}
          className={`${inputClass} sm:w-auto`}
        >
          <option value="todos">Contactos y cotizaciones</option>
          <option value="contact">Contactos</option>
          <option value="quote">Cotizaciones</option>
        </select>
      </header>

      {filtered.length === 0 ? (
        <p className="p-6 text-center text-sm text-slate-500">No hay leads con estos filtros.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-3 py-3 font-medium">Nombre</th>
                <th className="px-3 py-3 font-medium">Tipo</th>
                <th className="px-3 py-3 font-medium">Paquete</th>
                <th className="px-3 py-3 text-right font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-border/40">
              {filtered.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => setOpenId(lead.id)}
                  className="cursor-pointer transition hover:bg-midnight/60"
                >
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-400">{formatDate(lead.createdAt)}</td>
                  <td className="px-3 py-3">
                    <button type="button" className="text-left font-medium text-white hover:text-peach">
                      {lead.name}
                    </button>
                    <span className="block text-xs text-slate-500">{lead.email}</span>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={lead.type === "quote" ? "blue" : "slate"}>
                      {lead.type === "quote" ? "Cotización" : "Contacto"}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-slate-300">
                    {lead.packageSlug ? (packageNames[lead.packageSlug] ?? lead.packageSlug) : "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right text-slate-200">
                    {lead.estimatedTotal !== null ? formatMXN(lead.estimatedTotal) : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={statusTone[lead.status]}>{statusLabel[lead.status]}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Drawer open={open !== null} onClose={() => setOpenId(null)} title={open ? `Lead: ${open.name}` : "Lead"}>
        {open && (
          <LeadDetail
            key={open.id}
            lead={open}
            packageName={open.packageSlug ? (packageNames[open.packageSlug] ?? open.packageSlug) : null}
            onDeleted={() => setOpenId(null)}
          />
        )}
      </Drawer>
    </section>
  );
}

function LeadDetail({ lead, packageName, onDeleted }: { lead: Lead; packageName: string | null; onDeleted: () => void }) {
  const { call, pending, error } = useAdminApi();
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  const [saved, setSaved] = useState(false);
  const dirty = status !== lead.status || notes !== lead.notes;

  const save = async () => {
    setSaved(false);
    if (await call(`/api/admin/leads/${lead.id}`, "PATCH", { status, notes })) setSaved(true);
  };

  const remove = async () => {
    if (!window.confirm(`¿Eliminar el lead de ${lead.name}? Esta acción no se puede deshacer.`)) return;
    if (await call(`/api/admin/leads/${lead.id}`, "DELETE")) onDeleted();
  };

  const quote = lead.type === "quote" ? (lead.payload as QuotePayload) : null;
  const message = typeof lead.payload.mensaje === "string" ? lead.payload.mensaje : null;
  const subject = quote?.negocio ? `Tu cotización con SilverWebs – ${quote.negocio}` : "Tu mensaje a SilverWebs";
  const phoneDigits = lead.phone?.replace(/\D/g, "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={lead.type === "quote" ? "blue" : "slate"}>{lead.type === "quote" ? "Cotización" : "Contacto"}</Badge>
        <Badge tone={statusTone[lead.status]}>{statusLabel[lead.status]}</Badge>
        <span className="text-xs text-slate-500">{formatDate(lead.createdAt)}</span>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <Info label="Nombre" value={lead.name} />
        <Info label="Correo" value={lead.email} />
        {lead.phone && <Info label="Teléfono" value={lead.phone} />}
        {quote?.negocio && <Info label="Proyecto / negocio" value={quote.negocio} />}
      </dl>

      <div className="flex flex-wrap gap-2">
        <a href={`mailto:${lead.email}?subject=${encodeURIComponent(subject)}`} className={buttonClass.ghost}>
          <Mail className="size-4" />
          Responder por correo
        </a>
        {phoneDigits ? (
          <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className={buttonClass.ghost}>
            <MessageCircle className="size-4" />
            Abrir WhatsApp
          </a>
        ) : (
          <span className="self-center text-xs text-slate-500">Sin teléfono registrado para WhatsApp.</span>
        )}
      </div>

      {message && (
        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-mauve">Mensaje</h3>
          <p className="whitespace-pre-line rounded-lg bg-midnight/70 p-3 text-sm text-slate-200">{message}</p>
        </section>
      )}

      {quote?.result && <QuoteDetail quote={quote} packageName={packageName} />}

      <section className="space-y-4 border-t border-slate-border/60 pt-5">
        <Field label="Estado">
          <select value={status} onChange={(e) => setStatus(e.target.value as LeadStatus)} className={inputClass}>
            {LEAD_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Notas internas" hint="Solo visibles en el panel.">
          <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
        </Field>
        <ErrorMessage message={error} />
        {saved && !dirty && <p className="text-sm text-emerald-300">Cambios guardados.</p>}
        <div className="flex flex-wrap justify-between gap-3">
          <button type="button" onClick={remove} disabled={pending} className={buttonClass.danger}>
            <Trash2 className="size-4" />
            Eliminar lead
          </button>
          <button type="button" onClick={save} disabled={pending || !dirty} className={buttonClass.primary}>
            {pending ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="truncate text-slate-200" title={value}>
        {value}
      </dd>
    </div>
  );
}

function QuoteDetail({ quote, packageName }: { quote: QuotePayload; packageName: string | null }) {
  const result = quote.result ?? {};
  const lines = Array.isArray(result.lines) ? result.lines : [];
  const schedule = Array.isArray(result.schedule) ? result.schedule : [];
  return (
    <section className="space-y-4">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-mauve">Cotización</h3>
      <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-midnight/70 p-3">
        <span className="text-sm text-slate-300">{packageName ?? "Paquete"}</span>
        <span className="text-2xl font-extrabold text-peach">{formatMXN(result.total ?? 0)}</span>
      </div>
      <ul className="space-y-1 text-sm">
        {lines.map((line) => (
          <li key={line.label} className="flex justify-between gap-3">
            <span className={line.included ? "text-emerald-300" : "text-slate-300"}>
              {line.included ? "✓ " : ""}
              {line.label}
            </span>
            <span className="shrink-0 text-slate-200">{line.included ? "Incluido" : formatMXN(line.amount)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <Info label="Diseño UI/UX" value={quote.input?.needsDesign ? "Necesita propuesta" : "Ya tiene diseño"} />
        <Info
          label={`Anticipo (${Math.round((result.depositRate ?? 0) * 100)}%)`}
          value={formatMXN(result.deposit ?? 0)}
        />
        <Info label="Plazo" value={result.termLabel ?? "—"} />
        <Info
          label="Cuotas"
          value={`${result.installments ?? "—"} × ${result.installmentsExact ? "" : "≈ "}${formatMXN(result.installmentAmount ?? 0)}`}
        />
      </dl>
      {result.planLabel && <p className="text-xs text-slate-400">Plan: {result.planLabel}</p>}
      {schedule.length > 0 && (
        <details className="rounded-lg border border-slate-border">
          <summary className="cursor-pointer px-3 py-2 text-sm text-slate-300">Tabla de pagos ({schedule.length})</summary>
          <ul className="divide-y divide-slate-border/40 text-xs">
            {schedule.map((p) => (
              <li key={p.n} className="flex justify-between gap-3 px-3 py-1.5">
                <span className="text-slate-400">{p.concept}</span>
                <span className="text-slate-200">{formatMXN(p.amount)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
