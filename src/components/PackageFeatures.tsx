"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";
import { Collapse } from "@/components/ui/Collapse";

function FeatureItem({ feature }: { feature: string }) {
  return (
    <li className="flex gap-2.5 text-slate-300">
      <Check className="mt-0.5 size-4 shrink-0 text-peach" />
      {feature}
    </li>
  );
}

/**
 * `compact`: muestra menos beneficios antes de "Ver todos", con letra más pequeña.
 * `footnote` (p. ej. lo que no incluye) va al final del desplegable.
 */
export function PackageFeatures({
  features,
  compact = false,
  footnote,
}: {
  features: string[];
  compact?: boolean;
  footnote?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const visibleCount = compact ? 2 : 5;
  const visible = features.slice(0, visibleCount);
  const extra = features.slice(visibleCount);

  return (
    <div className={compact ? "mt-4 text-[0.8rem]" : "mt-5 text-sm"}>
      <ul className={compact ? "space-y-1.5" : "space-y-2.5"}>
        {visible.map((feature) => (
          <FeatureItem key={feature} feature={feature} />
        ))}
      </ul>

      {(extra.length > 0 || footnote) && (
        <>
          <Collapse open={expanded} id={panelId}>
            <ul className={compact ? "space-y-1.5 pt-1.5" : "space-y-2.5 pt-2.5"}>
              {extra.map((feature) => (
                <FeatureItem key={feature} feature={feature} />
              ))}
            </ul>
            {footnote}
          </Collapse>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((v) => !v)}
            className={`${compact ? "mt-2" : "mt-3"} text-xs font-semibold text-peach transition hover:text-peach/75`}
          >
            {expanded ? "− Ver menos" : extra.length > 0 ? `+ Ver todos los beneficios (${extra.length} más)` : "+ Ver detalles"}
          </button>
        </>
      )}
    </div>
  );
}
