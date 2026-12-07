import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { buttonStyles } from "@/components/ui/styles";

/** 404 con la estructura del sitio público (el layout raíz ya no incluye Navbar ni Footer). */
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center bg-abyss px-4 py-32 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-mauve">Error 404</p>
        <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Página no encontrada</h1>
        <p className="mt-4 max-w-md text-slate-400">La página que buscas no existe o cambió de dirección.</p>
        <Link href="/" className={`${buttonStyles.primary} mt-8`}>
          Volver al inicio
        </Link>
      </main>
      <Footer />
    </>
  );
}
