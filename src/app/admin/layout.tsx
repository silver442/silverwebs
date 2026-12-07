import type { Metadata } from "next";

// Panel privado: fuera de buscadores (además de `Disallow: /admin` en robots.txt).
export const metadata: Metadata = {
  title: { default: "Panel", template: "%s | Admin SilverWebs" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-screen flex-1 flex-col bg-abyss text-slate-200">{children}</div>;
}
