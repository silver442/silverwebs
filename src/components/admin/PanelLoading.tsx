import { Loader2 } from "lucide-react";

export function PanelLoading() {
  return (
    <div className="flex flex-1 items-center justify-center py-32 text-slate-500">
      <Loader2 aria-label="Cargando" className="size-6 animate-spin" />
    </div>
  );
}
