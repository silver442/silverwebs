/** Año actual (en páginas estáticas se fija al generar el build; el sitio se redespliega más de una vez al año). */
export function CurrentYear() {
  return <>{new Date().getFullYear()}</>;
}
