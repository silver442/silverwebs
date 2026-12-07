"use client";

import { buttonClass } from "@/components/admin/ui";

/** Errores del panel (p. ej. D1 no disponible al correr `next dev` sin bindings). */
export default function PanelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="glass-card mx-auto max-w-lg rounded-2xl p-8 text-center">
      <h1 className="text-lg font-semibold text-white">No se pudo cargar esta sección</h1>
      <p className="mt-2 text-sm text-slate-400">
        Revisa que la base de datos D1 esté disponible y vuelve a intentarlo.
        {error.digest && <span className="mt-1 block text-xs text-slate-600">Ref: {error.digest}</span>}
      </p>
      <button type="button" onClick={reset} className={`${buttonClass.primary} mt-6`}>
        Reintentar
      </button>
    </div>
  );
}
