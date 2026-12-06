import { maintenanceFee, packages } from "@/data/packages";
import { PHASED_DELIVERY_NOTE } from "@/data/quoteOptions";
import { formatMXN } from "@/lib/format";

const deliveryAnswer = packages
  .map(({ name, delivery }) =>
    delivery.launch
      ? `${name}: versión funcional en ${delivery.launch} y desarrollo completo en ${delivery.full}`
      : `${name}: ${delivery.full}`,
  )
  .join("; ");

const paymentAnswer = packages
  .map(({ name, financing }) => {
    const pct = Math.round(financing.depositRate * 100);
    if (!financing.termMonths) return `${name}: ${pct}% de anticipo y ${100 - pct}% al entregar`;
    const terms = financing.termMonths;
    return `${name}: ${pct}% de anticipo y el saldo en ${terms[0]} a ${terms[terms.length - 1]} meses`;
  })
  .join("; ");

export const faqs = [
  {
    question: "¿Cómo funcionan los plazos de entrega?",
    answer: `Depende del paquete. ${deliveryAnswer}.`,
  },
  {
    question: "¿Cómo funciona la entrega por fases?",
    answer: PHASED_DELIVERY_NOTE,
  },
  {
    question: "¿De quién es el código fuente?",
    answer:
      "Tuyo, al 100%. Desde el primer día el proyecto vive en un repositorio de GitHub y, al liquidar el 100% del plan de financiamiento, se transfiere a tu cuenta junto con el control del dominio y los accesos de hosting. Sin licencias, sin dependencia y sin comisiones ocultas.",
  },
  {
    question: "¿Cómo se realizan los pagos?",
    answer: `${paymentAnswer}. En los paquetes con financiamiento, el saldo se divide en cuotas semanales, quincenales o mensuales según el plazo que elijas en el cotizador.`,
  },
  {
    question: "¿Cuántas revisiones incluye?",
    answer:
      "Los paquetes de Arranque incluyen hasta 2 rondas de revisión. En los paquetes para PyMEs hay revisiones semanales, y en Plataformas revisiones periódicas durante todo el desarrollo para validar avances contigo.",
  },
  {
    question: "¿Qué pasa después de la entrega?",
    answer: `Para cambios de contenido, ajustes puntuales o actualizaciones posteriores a la entrega aplica una cuota fija de mantenimiento de ${formatMXN(maintenanceFee.price)} MXN por ${maintenanceFee.unit}, bajo demanda: sin contratos ni mensualidades obligatorias.`,
  },
  {
    question: "¿El precio del cotizador es definitivo?",
    answer:
      "Es una estimación muy cercana. El precio final se confirma tras una llamada breve para revisar el alcance exacto de tu proyecto.",
  },
];

export const scope = {
  included: [
    "Diseño y desarrollo del sitio o plataforma",
    "Configuración de hosting (Cloudflare, Vercel o DigitalOcean) y despliegue",
    "Código fuente en GitHub, 100% de tu propiedad",
    "Dominio .com el primer año (desde el paquete Inicial + Dominio)",
    "Integración técnica de pasarela de pagos y servicios",
    "Captura inicial de contenido de muestra",
  ],
  client: [
    "Fotografía profesional y material gráfico",
    "Textos legales (aviso de privacidad, términos y condiciones)",
    "Captura masiva de cientos de productos (se cotiza aparte)",
    "Comisiones de la pasarela de pagos (Stripe, Mercado Pago, etc.)",
    "Renovación del dominio después del primer año",
  ],
};
