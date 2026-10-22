// Datos mock: personas, estaciones, recompensas y misiones personalizadas.
import type { Servicio } from "./rules";

export type PersonaId = "lucia" | "alex" | "nayra";

export interface Vehiculo {
  matricula: string;
  alias: string;
  energia: "Gasolina 95" | "Diésel" | "Eléctrico";
}

export interface Persona {
  id: PersonaId;
  nombre: string;
  edad: number;
  descripcion: string;
  vehiculo: Vehiculo | null;
}

export const PERSONAS: Record<PersonaId, Persona> = {
  lucia: {
    id: "lucia",
    nombre: "Lucía",
    edad: 21,
    descripcion: "Conduce el coche de su madre y reposta donde le pilla más barato.",
    vehiculo: { matricula: "4821 MLK", alias: "Coche de mamá", energia: "Gasolina 95" },
  },
  alex: {
    id: "alex",
    nombre: "Álex",
    edad: 22,
    descripcion: "Conduce un eléctrico. Su recarga cuenta igual que un repostaje.",
    vehiculo: { matricula: "7390 LZN", alias: "Mi eléctrico", energia: "Eléctrico" },
  },
  nayra: {
    id: "nayra",
    nombre: "Nayra",
    edad: 17,
    descripcion: "Aún no tiene carné. Mantiene la racha con cafés junto a su Crew.",
    vehiculo: null,
  },
};

export interface Estacion {
  nombre: string;
  zona: string;
  distancia: string;
  servicios: string[];
}

export const ESTACIONES: Estacion[] = [
  { nombre: "DISA Alcaravaneras", zona: "Las Palmas de Gran Canaria", distancia: "Estás aquí", servicios: ["Tienda", "Cafetería", "Lavado"] },
  { nombre: "DISA Chil", zona: "Las Palmas de Gran Canaria", distancia: "1,2 km", servicios: ["Tienda", "Recarga", "Lavado"] },
  { nombre: "DISA Escaleritas", zona: "Las Palmas de Gran Canaria", distancia: "2,8 km", servicios: ["Tienda", "Cafetería"] },
];

export const ESTACION_ACTUAL = ESTACIONES[0];

export interface Miembro {
  id: string;
  nombre: string;
  color: string;
  yo?: boolean;
  vino: boolean;
  bateria: number;
  racha: number;
}

export const COLORES_CREW = ["#005ba9", "#23955a", "#d9822b", "#8a5cf6", "#d94f7a"];

export type TipoRecompensa = "bienvenida" | "semanal" | "crew" | "hito" | "rookie";

export interface Recompensa {
  id: string;
  tipo: TipoRecompensa;
  titulo: string;
  detalle: string;
  /** Dónde se recoge. "tienda" lleva a la persona a entrar (feedback de DISA). */
  recoger: "tienda" | "app" | "lavado";
  caducaDias: number | null;
  canjeada: boolean;
  codigo: string;
}

export interface OpcionRecompensa {
  id: string;
  titulo: string;
  detalle: string;
  recoger: Recompensa["recoger"];
  icono: "cafe" | "descuento" | "puntos" | "recarga" | "lavado" | "snack";
  paraTi?: boolean;
}

// Ofertas personalizadas según el perfil de visitas (feedback de DISA).
export const OPCIONES_SEMANALES: Record<PersonaId, OpcionRecompensa[]> = {
  lucia: [
    { id: "dto", titulo: "Descuento en tu próximo repostaje", detalle: "6 cts/l, se aplica solo al pagar desde la app", recoger: "app", icono: "descuento", paraTi: true },
    { id: "cafe", titulo: "Café gratis", detalle: "Recógelo en la tienda", recoger: "tienda", icono: "cafe" },
    { id: "puntos", titulo: "Puntos DISA extra", detalle: "+50 puntos Mi Energía", recoger: "app", icono: "puntos" },
  ],
  alex: [
    { id: "kwh", titulo: "20 kWh de recarga", detalle: "En cualquier cargador DISA", recoger: "app", icono: "recarga", paraTi: true },
    { id: "cafe", titulo: "Café gratis", detalle: "Mientras carga, en la tienda", recoger: "tienda", icono: "cafe" },
    { id: "lavado", titulo: "Lavado exprés", detalle: "Enseña el código en el túnel", recoger: "lavado", icono: "lavado" },
  ],
  nayra: [
    { id: "cafe", titulo: "Café y bollería", detalle: "Recógelo en la tienda", recoger: "tienda", icono: "cafe", paraTi: true },
    { id: "snack", titulo: "Snack a elegir", detalle: "De la nevera de la tienda", recoger: "tienda", icono: "snack" },
    { id: "puntos", titulo: "Puntos DISA extra", detalle: "+50 puntos Mi Energía", recoger: "app", icono: "puntos" },
  ],
};

export interface Mision {
  id: string;
  titulo: string;
  detalle: string;
  servicio: Servicio;
  enEstacion: boolean;
}

// Misiones personalizadas: suman batería (17 %) pero no racha.
export const MISIONES: Record<PersonaId, Mision[]> = {
  lucia: [
    { id: "m-lavado", titulo: "Prueba el lavado esta semana", detalle: "Elegida porque nunca has usado el túnel", servicio: "lavado", enEstacion: true },
    { id: "m-invita", titulo: "Invita a alguien a tu Crew", detalle: "Os quedan 2 huecos de 5", servicio: "mision", enEstacion: false },
  ],
  alex: [
    { id: "m-chil", titulo: "Recarga en DISA Chil", detalle: "Cargador rápido libre por la tarde", servicio: "recarga", enEstacion: true },
    { id: "m-perfil", titulo: "Completa tu perfil de vehículo", detalle: "Te avisamos cuando haya cargador libre", servicio: "mision", enEstacion: false },
  ],
  nayra: [
    { id: "m-bocadillo", titulo: "Prueba el nuevo bocadillo", detalle: "Elegida porque sueles venir a mediodía", servicio: "tienda", enEstacion: true },
    { id: "m-quiz", titulo: "Test de seguridad vial", detalle: "5 preguntas para tu carné", servicio: "mision", enEstacion: false },
  ],
};

export const RECOMPENSA_CREW_SEMANA: Record<number, string> = {
  1: "Café para toda la Crew",
  2: "Lavado exprés para toda la Crew",
  4: "Snack para toda la Crew",
  5: "Descuento de 4 cts/l para toda la Crew",
};

// Meta 2 de la Crew: todos llenan su batería esa semana. Recompensa grande, con un partner.
export const RECOMPENSA_CREW_TOPE = {
  titulo: "Entradas de cine para toda la Crew",
  detalle: "Plan con un partner local. Crew a tope: todos llenasteis la batería esta semana.",
};

export const codigo = () => "GO-" + Math.random().toString(36).slice(2, 6).toUpperCase();
