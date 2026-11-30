// Reglas de juego de DISA GO (funciones puras, sin estado).
// Decisiones cerradas el 22/10: cada tipo de servicio suma una vez por semana,
// tope 100 %, bonus por cesta +10 % y las misiones no cuentan para la racha.

export type Servicio =
  | "primeraVisita"
  | "repostaje"
  | "recarga"
  | "lavado"
  | "cafe"
  | "mision"
  | "tienda";

interface InfoServicio {
  label: string;
  /** Porcentaje de batería que aporta. "33 %" es un tercio exacto: tres visitas llenan. */
  valor: number;
  color: string;
  /** Cuenta como visita con compra (racha y Crew). Las misiones no. */
  conCompra: boolean;
}

export const SERVICIOS: Record<Servicio, InfoServicio> = {
  primeraVisita: { label: "Primera visita", valor: 100 / 3, color: "#fff1b8", conCompra: true },
  repostaje: { label: "Repostaje", valor: 100 / 3, color: "#fdc528", conCompra: true },
  recarga: { label: "Recarga", valor: 100 / 3, color: "#7fd8b4", conCompra: true },
  lavado: { label: "Lavado", valor: 27, color: "#7ec8f2", conCompra: true },
  cafe: { label: "Café", valor: 20, color: "#f0a65e", conCompra: true },
  mision: { label: "Misión", valor: 17, color: "#c7b5f5", conCompra: false },
  tienda: { label: "Tienda", valor: 13, color: "#f59ab4", conCompra: true },
};

export const ORDEN_SERVICIOS: Servicio[] = [
  "primeraVisita",
  "repostaje",
  "recarga",
  "lavado",
  "cafe",
  "mision",
  "tienda",
];

export const BONUS_CESTA = 10;
export const COLOR_BONUS = "#ffffff";

export interface Semana {
  servicios: Servicio[];
  bonusCesta: boolean;
  /** Ya hubo al menos una visita con compra esta semana (la racha ya contó). */
  conCompra: boolean;
}

export const semanaVacia = (): Semana => ({ servicios: [], bonusCesta: false, conCompra: false });

export function bateria(s: Semana): number {
  const total =
    s.servicios.reduce((acc, k) => acc + SERVICIOS[k].valor, 0) + (s.bonusCesta ? BONUS_CESTA : 0);
  return Math.min(100, total);
}

export const pct = (n: number) => Math.round(n);

export interface Segmento {
  key: Servicio | "bonus";
  label: string;
  valor: number;
  color: string;
}

/** Trozos de la batería en orden de llegada, recortados al 100 %. */
export function segmentos(s: Semana): Segmento[] {
  const out: Segmento[] = [];
  let acc = 0;
  const piezas: Segmento[] = s.servicios.map((k) => ({
    key: k,
    label: SERVICIOS[k].label,
    valor: SERVICIOS[k].valor,
    color: SERVICIOS[k].color,
  }));
  if (s.bonusCesta) piezas.push({ key: "bonus", label: "Combo cesta", valor: BONUS_CESTA, color: COLOR_BONUS });
  for (const p of piezas) {
    const v = Math.min(p.valor, 100 - acc);
    if (v <= 0) break;
    out.push({ ...p, valor: v });
    acc += v;
  }
  return out;
}

export interface ResultadoVisita {
  semana: Semana;
  /** Servicios que han sumado batería en esta visita. */
  sumados: Servicio[];
  /** Servicios que ya habían sumado esta semana. */
  repetidos: Servicio[];
  bonus: boolean;
  antes: number;
  despues: number;
  llenaAhora: boolean;
  /** Es la primera visita con compra de la semana: suma racha. */
  cuentaRacha: boolean;
}

/**
 * Registra una visita. `visitaPrevia` son los servicios de la misma visita ya
 * registrados (p. ej. el repostaje pagado antes de entrar a la tienda), para el bonus por cesta.
 */
export function registrarVisita(s: Semana, servicios: Servicio[], visitaPrevia: Servicio[] = []): ResultadoVisita {
  const antes = bateria(s);
  const sumados = servicios.filter((k, i) => !s.servicios.includes(k) && servicios.indexOf(k) === i);
  const repetidos = servicios.filter((k) => s.servicios.includes(k));
  const enVisita = new Set([...visitaPrevia, ...servicios]);
  const esCesta = enVisita.has("tienda") && (enVisita.has("repostaje") || enVisita.has("recarga"));
  const bonus = esCesta && !s.bonusCesta;
  const conCompraAhora = servicios.some((k) => SERVICIOS[k].conCompra);
  const semana: Semana = {
    servicios: [...s.servicios, ...sumados],
    bonusCesta: s.bonusCesta || bonus,
    conCompra: s.conCompra || conCompraAhora,
  };
  const despues = bateria(semana);
  return {
    semana,
    sumados,
    repetidos,
    bonus,
    antes,
    despues,
    llenaAhora: antes < 100 && despues >= 100,
    cuentaRacha: conCompraAhora && !s.conCompra,
  };
}

/**
 * Qué le falta a una batería casi llena (≥ 80 %), en el orden en que conviene hacerlo:
 * primero el combo (comprar en la tienda en la misma visita que el repostaje), que es
 * lo que pidió DISA, y luego los servicios que aún no han sumado esta semana.
 */
export function pistaBateria(s: Semana, electrico: boolean): string | null {
  const valor = bateria(s);
  if (valor >= 100 || valor < 80) return null;
  const opciones: string[] = [];
  if (!s.bonusCesta)
    opciones.push(`la próxima vez que ${electrico ? "recargues" : "repostes"}, compra algo en la tienda (combo +${BONUS_CESTA} %)`);
  const combustible: Servicio = electrico ? "recarga" : "repostaje";
  for (const k of [combustible, "lavado", "cafe", "mision", "tienda"] as Servicio[]) {
    if (!s.servicios.includes(k)) opciones.push(`${k === "mision" ? "haz una misión" : SERVICIOS[k].label.toLowerCase()} (+${pct(SERVICIOS[k].valor)} %)`);
  }
  if (!opciones.length) return null;
  const txt = opciones.slice(0, 2).join(", o ");
  return `Te falta un ${pct(100 - valor)} %: ${txt}.`;
}

export const HITOS_RACHA = [
  { semanas: 4, titulo: "Lavado completo", detalle: "Tu primer hito" },
  { semanas: 12, titulo: "Plan con un partner", detalle: "Cine o un evento local" },
  { semanas: 26, titulo: "Recompensa premium", detalle: "Medio año volviendo" },
  { semanas: 52, titulo: "Insignia Año completo", detalle: "DISA es la tuya" },
];

// Puntos Mi Energía DISA. DISA confirmó que dependen del combustible, los aditivos y la cantidad,
// y que no caducan. Los coeficientes son ilustrativos.
export const PUNTOS_POR_LITRO: Record<string, number> = {
  "Gasolina 95": 1,
  "Gasolina 98": 1.5,
  "Diésel": 1,
  "Diésel aditivado": 2,
};
export const PRECIO_LITRO: Record<string, number> = {
  "Gasolina 95": 1.459,
  "Gasolina 98": 1.589,
  "Diésel": 1.399,
  "Diésel aditivado": 1.489,
};

export const eur = (n: number) =>
  n.toLocaleString("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
