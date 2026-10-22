// Historia guiada "Vive el año de Lucía". Cada paso lleva a una pantalla y,
// si tiene `momento`, carga ese estado al entrar.
import type { MomentoId } from "./store";

export type Acto = "Elegir DISA" | "Volver" | "Seguir conectada";

export interface Paso {
  ruta: string;
  acto: Acto;
  cuando: string;
  texto: string;
  momento?: MomentoId;
  /** Qué tiene que tocar la persona en la pantalla (si hay algo que hacer). */
  pista?: string;
}

export const ACTOS: Acto[] = ["Elegir DISA", "Volver", "Seguir conectada"];

export const PASOS: Paso[] = [
  {
    ruta: "/whatsapp",
    momento: "inicio",
    acto: "Elegir DISA",
    cuando: "Día 0",
    texto: "A Lucía le llega un WhatsApp de Marta. Nada de anuncios: la invita una amiga.",
    pista: "Abre el enlace de la invitación",
  },
  {
    ruta: "/invite/marta",
    acto: "Elegir DISA",
    cuando: "Día 0",
    texto: "«¿Otra app de puntos? Bueno, si es para ir con estas, vale.»",
    pista: "Únete a la Crew",
  },
  {
    ruta: "/onboarding",
    acto: "Elegir DISA",
    cuando: "Día 0",
    texto: "Coche, tarjeta y Crew: dentro en tres pasos. Si lo deja a medias, a las 24 h le recordamos que su café la espera.",
    pista: "Completa los tres pasos",
  },
  {
    ruta: "/inicio",
    momento: "dia-0",
    acto: "Elegir DISA",
    cuando: "Día 0",
    texto: "Su Mi Energía DISA de siempre, con DISA GO dentro: batería, racha y Crew.",
  },
  {
    ruta: "/estacion",
    momento: "dia-2",
    acto: "Elegir DISA",
    cuando: "Día 2",
    texto: "Necesita gasolina y la low-cost está al lado. «Por un par de céntimos, me quedo con el café y la Crew.»",
    pista: "Pulsa Llenar depósito",
  },
  {
    ruta: "/estacion/repostando",
    acto: "Elegir DISA",
    cuando: "Día 2",
    texto: "Reposta. La app ya sabe el surtidor y el coche.",
    pista: "Cuelga la manguera",
  },
  {
    ruta: "/estacion/pago",
    acto: "Elegir DISA",
    cuando: "Día 2",
    texto: "Se va sin pasar por caja. «¿Ya está? ¿Ni cola ni enseñar el QR?»",
  },
  {
    ruta: "/go",
    acto: "Volver",
    cuando: "Día 2",
    texto: "Su progreso llega en segundos: la batería semanal se llena con cada visita y se vacía el lunes.",
  },
  {
    ruta: "/go/crew",
    momento: "semana-2",
    acto: "Volver",
    cuando: "Semana 2",
    texto: "No necesita gasolina, pero solo falta ella para el lavado de toda la Crew. Un café cuenta igual que un depósito.",
    pista: "Pasa por la cafetería",
  },
  {
    ruta: "/go/crew/como-funciona",
    acto: "Volver",
    cuando: "Semana 2",
    texto: "La Crew es cooperativa: de 2 a 5 amigos, sin rankings y sin ver lo que gasta nadie.",
  },
  {
    ruta: "/go/racha",
    momento: "semana-4",
    acto: "Volver",
    cuando: "Semana 4",
    texto: "Cuatro semanas seguidas: primer hito de racha. Si una semana no puede venir, el comodín del mes se aplica solo.",
  },
  {
    ruta: "/estacion/pago",
    momento: "semana-5",
    acto: "Volver",
    cuando: "Semana 5",
    texto: "Reposta y, de paso, entra a la tienda: el combo surtidor + tienda suma un 10 % extra y su batería se llena.",
    pista: "Compra algo en la tienda",
  },
  {
    ruta: "/go/crew",
    acto: "Volver",
    cuando: "Semana 5",
    texto: "Marta y Nayra ya tenían la batería llena. Con la de Lucía, la Crew está a tope: entradas de cine para todos.",
  },
  {
    ruta: "/go/recompensas",
    acto: "Volver",
    cuando: "Semana 5",
    texto: "Batería llena. Ella elige su recompensa, con opciones pensadas para cómo usa DISA.",
    pista: "Elige una recompensa",
  },
  {
    ruta: "/go/mi-ano",
    momento: "ano-1",
    acto: "Seguir conectada",
    cuando: "Año 1",
    texto: "«Voy a la DISA, que ahí tengo la racha y a mi Crew.» Los puntos se copian; una Crew esperándote, no.",
  },
  {
    ruta: "/rookie",
    momento: "nayra",
    acto: "Seguir conectada",
    cuando: "Mientras tanto",
    texto: "Nayra aprueba el carné. Escanea el QR de su autoescuela y Rookie se activa sin perder su racha ni su Crew.",
    pista: "Escanea el QR de la autoescuela",
  },
  {
    ruta: "/fin",
    acto: "Seguir conectada",
    cuando: "Y ahora tú",
    texto: "Así es un año con DISA GO. Explora la app libremente o vive el recorrido de Álex o Nayra.",
  },
];
