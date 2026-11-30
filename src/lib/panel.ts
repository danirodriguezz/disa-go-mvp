// Panel del piloto para DISA: DATOS SINTÉTICOS DE DEMOSTRACIÓN.
// Coherentes con el escenario económico de la presentación
// (presentacion/ESCENARIO_ECONOMICO.md): 20 estaciones + 20 de control en
// Gran Canaria, 65 Gen Z por estación, 40 % se activa (≈ 520), 12 semanas,
// 2,05 € de margen por visita, 3.900 € de presupuesto y objetivo de 1,2
// visitas extra al mes por joven.

import { RUTAS } from "./panel-rutas";

export type Escenario = "funciona" | "corto";

export const SEMANAS = 12;
export const OBJETIVO = 1.2; // visitas extra al mes para cubrir el coste
export const MARGEN_VISITA = 2.05; // €
export const PRESUPUESTO = 3900; // € en recompensas
const POTENCIALES = 20 * 65; // 1.300 Gen Z en las estaciones del piloto
const ACTIVACION = 0.408; // ≈ 530 activos al final

// Ruido determinista (siempre igual en cada carga)
function ruido(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x) - 0.5; // −0,5 … 0,5
}

const P = {
  funciona: { tope: 1.55, costeSemana: 0.56, racha: 0.61, cesta: 0.34, ret30: 0.74, ret60: 0.62 },
  corto: { tope: 0.6, costeSemana: 0.52, racha: 0.44, cesta: 0.26, ret30: 0.63, ret60: 0.49 },
};
const CONTROL = { cesta: 0.21, ret30: 0.58, ret60: 0.45 };

/** Visitas al mes por joven en las estaciones de control (sin DISA GO). */
export const control = (w: number) => 2.1 + ruido(w + 3) * 0.12;
/** Visitas extra al mes por joven atribuibles a DISA GO. */
export const extra = (w: number, e: Escenario) =>
  Math.max(0, P[e].tope * (1 - Math.exp(-w / 3.2)) + ruido(w + 40) * 0.08);
export const piloto = (w: number, e: Escenario) => control(w) + extra(w, e);
export const activos = (w: number) => Math.round(POTENCIALES * ACTIVACION * (1 - Math.exp(-w / 2.2)));

export interface Resumen {
  semana: number;
  extra: number;
  activos: number;
  crews: number;
  racha: number;
  cesta: number;
  cestaControl: number;
  gastado: number;
  costeMes: number;
  margenMes: number;
  retorno: number; // € de margen extra por cada € en recompensas
  ret30: { piloto: number; control: number } | null;
  ret60: { piloto: number; control: number } | null;
}

export function resumen(w: number, e: Escenario): Resumen {
  const p = P[e];
  let gastado = 0;
  for (let s = 1; s <= w; s++) {
    const nuevos = activos(s) - activos(s - 1);
    gastado += activos(s) * p.costeSemana + nuevos * 0.4; // + café de bienvenida
  }
  const x = extra(w, e);
  const costeMes = p.costeSemana * 4.33;
  const margenMes = x * MARGEN_VISITA;
  const a = activos(w);
  return {
    semana: w,
    extra: x,
    activos: a,
    crews: Math.round((a * 0.82) / 3.1),
    racha: p.racha + ruido(w + 7) * 0.02,
    cesta: p.cesta,
    cestaControl: CONTROL.cesta,
    gastado,
    costeMes,
    margenMes,
    retorno: margenMes / costeMes,
    // El retorno a 30 días se puede medir desde la semana 5; a 60, desde la 9.
    ret30: w >= 5 ? { piloto: p.ret30, control: CONTROL.ret30 } : null,
    ret60: w >= 9 ? { piloto: p.ret60, control: CONTROL.ret60 } : null,
  };
}

/** Reparto de las visitas de los jóvenes activos por tipo. */
export function cesta(e: Escenario) {
  return e === "funciona"
    ? [
        { k: "Solo repostaje", v: 0.41, c: "#3b8fd8" },
        { k: "Repostaje + tienda", v: 0.27, c: "#fdc528" },
        { k: "Café o tienda sin repostar", v: 0.19, c: "#f08a4b" },
        { k: "Lavado", v: 0.08, c: "#23955a" },
        { k: "Recarga eléctrica", v: 0.05, c: "#a78bfa" },
      ]
    : [
        { k: "Solo repostaje", v: 0.52, c: "#3b8fd8" },
        { k: "Repostaje + tienda", v: 0.2, c: "#fdc528" },
        { k: "Café o tienda sin repostar", v: 0.15, c: "#f08a4b" },
        { k: "Lavado", v: 0.08, c: "#23955a" },
        { k: "Recarga eléctrica", v: 0.05, c: "#a78bfa" },
      ];
}

// ---------- Mapa de Gran Canaria (proyección simple lon/lat → SVG) ----------
const LON0 = -15.85;
const LAT0 = 28.2;
const KX = 0.883 * 1000; // cos(28°)
export const MAPA = { w: 452, h: 480 };
export const xy = (lon: number, lat: number): [number, number] => [(lon - LON0) * KX, (LAT0 - lat) * 1000];

// Costa aproximada, en el sentido de las agujas del reloj desde Agaete
const COSTA: [number, number][] = [
  [-15.715, 28.1], [-15.712, 28.135], [-15.705, 28.165], [-15.672, 28.16], [-15.645, 28.152], [-15.6, 28.153],
  [-15.555, 28.152], [-15.51, 28.147], [-15.47, 28.143], [-15.45, 28.142], [-15.434, 28.142], [-15.438, 28.16],
  [-15.432, 28.177], [-15.415, 28.182], [-15.4, 28.172], [-15.408, 28.152], [-15.413, 28.135], [-15.409, 28.115],
  [-15.405, 28.095], [-15.395, 28.07], [-15.383, 28.04], [-15.367, 28.01], [-15.36, 27.985], [-15.365, 27.955],
  [-15.358, 27.935], [-15.375, 27.915], [-15.385, 27.89], [-15.39, 27.865], [-15.405, 27.84], [-15.42, 27.82],
  [-15.45, 27.8], [-15.48, 27.79], [-15.52, 27.775], [-15.555, 27.76], [-15.575, 27.745], [-15.595, 27.735],
  [-15.625, 27.745], [-15.66, 27.755], [-15.685, 27.763], [-15.71, 27.78], [-15.74, 27.8], [-15.77, 27.825],
  [-15.8, 27.845], [-15.815, 27.875], [-15.825, 27.91], [-15.83, 27.95], [-15.825, 27.985], [-15.81, 28.02],
  [-15.79, 28.05], [-15.76, 28.075], [-15.735, 28.09],
];
export const COSTA_PATH =
  COSTA.map(([lon, lat], i) => `${i ? "L" : "M"}${xy(lon, lat).map((n) => n.toFixed(1)).join(" ")}`).join(" ") + " Z";

export interface Est {
  id: string;
  nombre: string;
  lon: number;
  lat: number;
  peso: number; // reparto relativo de jóvenes
  piloto: boolean;
}

const E = (id: string, nombre: string, lon: number, lat: number, peso: number, piloto: boolean): Est => ({
  id, nombre, lon, lat, peso, piloto,
});

// Ubicaciones aproximadas por barrio o municipio (no son direcciones reales de estaciones)
export const ESTACIONES_PANEL: Est[] = [
  E("P01", "Las Palmas · Alcaravaneras", -15.428, 28.124, 1.3, true),
  E("P02", "Las Palmas · Guanarteme", -15.443, 28.136, 1.1, true),
  E("P03", "Las Palmas · Escaleritas", -15.445, 28.11, 1.0, true),
  E("P04", "Las Palmas · Siete Palmas", -15.456, 28.1, 1.2, true),
  E("P05", "Las Palmas · Tafira (Universidad)", -15.455, 28.072, 1.6, true),
  E("P06", "Las Palmas · La Isleta", -15.42, 28.158, 0.8, true),
  E("P07", "Las Palmas · Vegueta", -15.4225, 28.1005, 0.9, true),
  E("P08", "Telde · Jinámar", -15.4081, 28.0385, 1.0, true),
  E("P09", "Telde · San Gregorio", -15.3921, 27.9971, 0.9, true),
  E("P10", "Telde · La Garita", -15.3878, 28.0152, 0.8, true),
  E("P11", "Ingenio · Carrizal", -15.415, 27.912, 0.9, true),
  E("P12", "Agüimes · Cruce de Arinaga", -15.4211, 27.8677, 0.8, true),
  E("P13", "Santa Lucía · Vecindario", -15.4375, 27.8436, 1.2, true),
  E("P14", "San Bartolomé · Playa del Inglés", -15.5703, 27.7690, 1.1, true),
  E("P15", "San Bartolomé · Maspalomas", -15.5875, 27.7625, 0.9, true),
  E("P16", "Mogán · Arguineguín", -15.6747, 27.7689, 0.7, true),
  E("P17", "Arucas", -15.523, 28.118, 0.8, true),
  E("P18", "Gáldar", -15.6519, 28.1415, 0.7, true),
  E("P19", "Santa Brígida", -15.505, 28.033, 0.7, true),
  E("P20", "Las Palmas · Tamaraceite", -15.475, 28.095, 1.0, true),
  E("C01", "Las Palmas · Mesa y López", -15.433, 28.131, 1, false),
  E("C02", "Las Palmas · Schamann", -15.436, 28.105, 1, false),
  E("C03", "Las Palmas · Lomo Apolinario", -15.444, 28.09, 1, false),
  E("C04", "Las Palmas · Puerto", -15.4285, 28.1415, 1, false),
  E("C05", "Las Palmas · San Cristóbal", -15.4185, 28.0835, 1, false),
  E("C06", "Las Palmas · Tafira Alta", -15.47, 28.06, 1, false),
  E("C07", "Telde · Melenara", -15.3855, 27.9835, 1, false),
  E("C08", "Telde · Casco", -15.3919, 27.9997, 1, false),
  E("C09", "Telde · Las Remudas", -15.3922, 28.0252, 1, false),
  E("C10", "Ingenio · Casco", -15.44, 27.92, 1, false),
  E("C11", "Agüimes · Arinaga", -15.4135, 27.8655, 1, false),
  E("C12", "Santa Lucía · Doctoral", -15.4512, 27.8269, 1, false),
  E("C13", "San Bartolomé · San Fernando", -15.5850, 27.7722, 1, false),
  E("C14", "San Bartolomé · Bahía Feliz", -15.5199, 27.7867, 1, false),
  E("C15", "Mogán · Puerto Rico", -15.7005, 27.7985, 1, false),
  E("C16", "Arucas · Bañaderos", -15.5418, 28.1473, 1, false),
  E("C17", "Santa María de Guía", -15.6292, 28.1447, 1, false),
  E("C18", "Teror", -15.548, 28.06, 1, false),
  E("C19", "Valsequillo", -15.498, 27.985, 1, false),
  E("C20", "San Mateo", -15.57, 28.01, 1, false),
];

const PESO_TOTAL = ESTACIONES_PANEL.filter((s) => s.piloto).reduce((a, s) => a + s.peso, 0);

/** Datos de una estación del piloto en la semana w. */
export function datosEstacion(s: Est, w: number, e: Escenario) {
  const i = Number(s.id.slice(1));
  const act = Math.round((activos(w) * s.peso) / PESO_TOTAL);
  const x = Math.max(0, extra(w, e) * (1 + ruido(i * 5.1) * 0.6));
  const visitasSemana = Math.round((act * (control(w) + x)) / 4.33);
  return { activos: act, extra: x, visitasSemana };
}

export interface Corredor {
  id: string;
  nombre: string;
  detalle: string;
  cuota: number; // % de los trayectos Gen Z registrados
  puntos: [number, number][];
  etiqueta: [number, number];
}

export const CORREDORES: Corredor[] = [
  {
    id: "GC-1",
    nombre: "GC-1 · Las Palmas ↔ Sur",
    detalle: "Trabajo, aeropuerto y playa: el gran eje",
    cuota: 0.41,
    etiqueta: [-15.352, 27.965],
    puntos: RUTAS["GC-1"],
  },
  {
    id: "GC-3",
    nombre: "GC-3 · Circunvalación y Universidad",
    detalle: "Picos de lunes a viernes, 8–9 h: horario de clase",
    cuota: 0.23,
    etiqueta: [-15.548, 28.092],
    puntos: RUTAS["GC-3"],
  },
  {
    id: "GC-2",
    nombre: "GC-2 · Las Palmas ↔ Norte",
    detalle: "Arucas, Guía y Gáldar: más fin de semana",
    cuota: 0.16,
    etiqueta: [-15.6, 28.172],
    puntos: RUTAS["GC-2"],
  },
  {
    id: "GC-15",
    nombre: "GC-4 y GC-15 · Tafira ↔ Santa Brígida",
    detalle: "Corto, pero muy repetido",
    cuota: 0.08,
    etiqueta: [-15.585, 28.036],
    puntos: RUTAS["GC-15"],
  },
];

export const pathDe = (pts: [number, number][]) =>
  pts.map(([lon, lat], i) => `${i ? "L" : "M"}${xy(lon, lat).map((n) => n.toFixed(1)).join(" ")}`).join(" ");
