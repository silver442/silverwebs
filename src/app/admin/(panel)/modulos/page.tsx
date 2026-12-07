import type { Metadata } from "next";
import { ModulesManager } from "@/components/admin/ModulesManager";
import { requireAdminPage } from "@/lib/auth/admin";
import { listAdminModules, listAdminPackages } from "@/lib/db/admin/packages";

export const metadata: Metadata = { title: "Módulos del Cotizador" };

export default async function AdminModulesPage() {
  await requireAdminPage();
  const [modules, packages] = await Promise.all([listAdminModules(), listAdminPackages()]);
  return (
    <ModulesManager
      modules={modules}
      packages={packages.map(({ slug, name, tier, includedModules, isActive }) => ({
        slug,
        name,
        tier,
        includedModules,
        isActive,
      }))}
    />
  );
}
