import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdminPage } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

/**
 * Sin sesión válida redirige al login. Cada página vuelve a verificarla: los layouts no se
 * re-renderizan al navegar entre páginas del panel, así que no bastan como única protección.
 */
export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireAdminPage();
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <AdminSidebar email={session.email} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
