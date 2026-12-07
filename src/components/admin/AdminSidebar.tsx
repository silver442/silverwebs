"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, FolderKanban, LayoutDashboard, LogOut, Menu, Package, Puzzle, X } from "lucide-react";

const sections = [
  { href: "/admin", label: "Resumen y Leads", icon: LayoutDashboard },
  { href: "/admin/proyectos", label: "Proyectos", icon: FolderKanban },
  { href: "/admin/paquetes", label: "Paquetes", icon: Package },
  { href: "/admin/modulos", label: "Módulos del Cotizador", icon: Puzzle },
] as const;

function Brand() {
  return (
    <span className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
      <span className="font-mono text-neon-blue">
        &lt;<span className="text-peach">/</span>&gt;
      </span>
      SilverWebs
      <span className="rounded bg-peach/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-peach">Admin</span>
    </span>
  );
}

export function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    await fetch("/api/admin/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/admin/login");
    router.refresh();
  };

  const nav = (
    <nav className="flex h-full flex-col gap-1 p-4">
      <div className="mb-6 flex items-center justify-between px-2">
        <Link href="/admin" onClick={() => setOpen(false)}>
          <Brand />
        </Link>
        <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú" className="text-slate-400 lg:hidden">
          <X className="size-5" />
        </button>
      </div>
      {sections.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
              active ? "bg-royal/60 font-semibold text-white" : "text-slate-400 hover:bg-midnight hover:text-white"
            }`}
          >
            <Icon className={`size-4 ${active ? "text-peach" : ""}`} />
            {label}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-slate-border/60 pt-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-midnight hover:text-white"
        >
          <ExternalLink className="size-4" />
          Ver sitio ↗
        </a>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-400 transition hover:bg-red-400/10 hover:text-red-300"
        >
          <LogOut className="size-4" />
          {loggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </button>
        <p className="truncate px-3 pt-2 text-xs text-slate-600" title={email}>
          {email}
        </p>
      </div>
    </nav>
  );

  return (
    <>
      {/* Barra superior en móvil */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-border bg-obsidian/95 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <button type="button" onClick={() => setOpen(true)} aria-label="Abrir menú" aria-expanded={open} className="text-slate-300">
          <Menu className="size-6" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Cerrar menú" onClick={() => setOpen(false)} className="absolute inset-0 bg-obsidian/70" />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-slate-border bg-obsidian">{nav}</aside>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-slate-border bg-obsidian lg:block">{nav}</aside>
    </>
  );
}
