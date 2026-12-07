import type { Metadata } from "next";
import { PackagesManager } from "@/components/admin/PackagesManager";
import { requireAdminPage } from "@/lib/auth/admin";
import { listAdminModules, listAdminPackages } from "@/lib/db/admin/packages";

export const metadata: Metadata = { title: "Paquetes" };

export default async function AdminPackagesPage() {
  await requireAdminPage();
  const [packages, modules] = await Promise.all([listAdminPackages(), listAdminModules()]);
  return (
    <PackagesManager
      packages={packages}
      modules={modules.map(({ id, name, isActive }) => ({ id, name, isActive }))}
    />
  );
}
