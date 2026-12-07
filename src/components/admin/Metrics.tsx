/** Tarjetas y barras del tablero, solo con Tailwind (sin librerías de gráficas). */

export function MetricCard({
  label,
  value,
  detail,
  accent = false,
  compact = false,
}: {
  label: string;
  value: string;
  detail?: string;
  accent?: boolean;
  /** Para textos largos (p. ej. un nombre de paquete): letra menor y hasta dos líneas. */
  compact?: boolean;
}) {
  return (
    <div className={`glass-card rounded-2xl p-5 ${accent ? "glow-ring" : ""}`}>
      <p className="text-xs font-semibold uppercase tracking-widest text-mauve">{label}</p>
      <p
        className={`mt-2 font-extrabold ${compact ? "line-clamp-2 text-lg leading-snug" : "truncate text-2xl sm:text-3xl"} ${accent ? "text-peach" : "text-white"}`}
        title={value}
      >
        {value}
      </p>
      {detail && <p className="mt-1 truncate text-xs text-slate-400">{detail}</p>}
    </div>
  );
}

export interface BarItem {
  label: string;
  value: number;
  /** Texto a la derecha de la barra; por defecto, `value`. */
  display?: string;
  color?: string;
}

export function BarList({ title, items, empty }: { title: string; items: BarItem[]; empty: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <section className="glass-card rounded-2xl p-5">
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      {items.length === 0 || items.every((i) => i.value === 0) ? (
        <p className="mt-4 text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.label}>
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <span className="truncate text-slate-300">{item.label}</span>
                <span className="shrink-0 font-semibold text-white">{item.display ?? item.value}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-midnight">
                <div
                  className={`h-full rounded-full ${item.color ?? "bg-neon-blue"}`}
                  style={{ width: `${Math.max(2, (item.value / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
