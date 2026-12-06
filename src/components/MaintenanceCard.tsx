import { Wrench } from "lucide-react";
import { maintenanceFee } from "@/data/packages";
import { formatMXN } from "@/lib/format";

/** Cuota fija de mantenimiento bajo demanda (Home y /paquetes). */
export function MaintenanceCard({ className = "" }: { className?: string }) {
  return (
    <div className={`glass-card mx-auto max-w-5xl rounded-2xl border-glow/50 p-5 sm:p-6 lg:px-8 ${className}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex gap-4">
          <span className="flex size-10 shrink-0 sm:size-11 items-center justify-center rounded-xl border border-glow/30 bg-glow/10">
            <Wrench className="size-5 text-glow" />
          </span>
          <div>
            <h3 className="text-base font-bold text-white sm:text-lg">{maintenanceFee.name}</h3>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">{maintenanceFee.description}</p>
          </div>
        </div>
        <p className="flex shrink-0 items-baseline gap-2 border-t border-slate-border/50 pt-4 md:block md:border-l md:border-t-0 md:pl-8 md:pt-0 md:text-right">
          <span className="text-xs uppercase tracking-[0.2em] text-peach/80 md:block">Cuota fija</span>
          <span className="ml-auto text-2xl font-extrabold text-peach sm:text-3xl md:ml-0">{formatMXN(maintenanceFee.price)}</span>
          <span className="text-sm text-slate-400"> MXN / {maintenanceFee.unit}</span>
        </p>
      </div>
    </div>
  );
}
