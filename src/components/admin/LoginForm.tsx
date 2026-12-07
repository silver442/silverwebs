"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LockKeyhole } from "lucide-react";
import { buttonClass, ErrorMessage, Field, inputClass } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (!res.ok || !json?.ok) {
        setError(json?.error ?? "No se pudo iniciar sesión.");
        return;
      }
      // El panel es dinámico: al navegar se renderiza en el servidor ya con la cookie nueva.
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="glass-card glow-ring w-full max-w-sm space-y-5 rounded-2xl p-6 sm:p-8">
      <div className="text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl border border-glow/30 bg-glow/10">
          <LockKeyhole className="size-5 text-glow" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-white">Panel de SilverWebs</h1>
        <p className="mt-1 text-sm text-slate-400">Acceso privado</p>
      </div>
      <Field label="Correo">
        <input
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Contraseña">
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <ErrorMessage message={error} />
      <button type="submit" disabled={pending} className={`${buttonClass.primary} w-full`}>
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
