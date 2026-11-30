"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  PERSONAS,
  ESTACION_ACTUAL,
  RECOMPENSA_CREW_SEMANA,
  OPCIONES_SEMANALES,
  RECOMPENSA_CREW_TOPE,
  codigo,
  type Miembro,
  type PersonaId,
  type Recompensa,
  type Vehiculo,
} from "./data";
import {
  HITOS_RACHA,
  PRECIO_LITRO,
  PUNTOS_POR_LITRO,
  registrarVisita,
  semanaVacia,
  bateria,
  type ResultadoVisita,
  type Semana,
  type Servicio,
} from "./rules";

export type MomentoId =
  | "inicio"
  | "dia-0"
  | "dia-2"
  | "semana-2"
  | "semana-4"
  | "semana-5"
  | "ano-1"
  | "nayra"
  | "alex";

export interface Pago {
  id: string;
  estacion: string;
  surtidor: number;
  energia: string;
  importe: number;
  cantidad: number;
  unidad: "L" | "kWh";
  puntos: number;
  servicios: Servicio[];
  descuento: number;
  tienda: { importe: number; puntos: number } | null;
}

export interface Evento {
  id: number;
  titulo: string;
  resultado: ResultadoVisita;
  /** Esta visita ha completado la meta 2 de la Crew (todos con la batería llena). */
  crewTope: boolean;
}

export interface Privacidad {
  matricula: boolean;
  crewVeBateria: boolean;
  ofertasPersonalizadas: boolean;
  ubicacion: boolean;
}

interface Datos {
  persona: PersonaId;
  momento: MomentoId;
  semanaNum: number;
  onboarded: boolean;
  vehiculo: Vehiculo | null;
  semana: Semana;
  visitasTotales: number;
  racha: number;
  rachaCrew: number;
  comodin: boolean;
  crewNombre: string;
  crew: Miembro[];
  puntos: number;
  ahorroMes: number;
  recompensas: Recompensa[];
  semanalElegida: boolean;
  ultimoPago: Pago | null;
  evento: Evento | null;
  privacidad: Privacidad;
  rookie: boolean;
  surtidor: number;
  story: { activo: boolean; paso: number };
  clean: boolean;
}

interface Acciones {
  aplicarMomento: (m: MomentoId) => void;
  completarOnboarding: (v: Vehiculo | null) => void;
  setSurtidor: (n: number) => void;
  pagar: () => void;
  comprarEnTienda: () => void;
  simularServicio: (s: Servicio, titulo?: string) => void;
  /** Repostaje (o recarga) y tienda en la misma visita: activa el combo +10 %. */
  simularCombo: () => void;
  elegirRecompensa: (opcionId: string) => void;
  canjear: (id: string) => void;
  activarRookie: () => void;
  setPrivacidad: (k: keyof Privacidad, v: boolean) => void;
  borrarMatricula: () => void;
  limpiarEvento: () => void;
  setStory: (s: Partial<Datos["story"]>) => void;
  setClean: (v: boolean) => void;
}

export type Estado = Datos & Acciones;

// ───────────────────────── Momentos (presets de la demo) ─────────────────────────

const PRIV_DEFECTO: Privacidad = {
  matricula: true,
  crewVeBateria: true,
  ofertasPersonalizadas: true,
  ubicacion: true,
};

function crewDe(persona: PersonaId, vinieron: Record<string, boolean>, rachaBase = 0): Miembro[] {
  if (persona === "alex") {
    return [
      { id: "alex", nombre: "Álex", color: "#23955a", yo: true, vino: !!vinieron.alex, bateria: 33, racha: rachaBase },
      { id: "ivan", nombre: "Iván", color: "#d9822b", vino: !!vinieron.ivan, bateria: 47, racha: rachaBase + 2 },
    ];
  }
  return [
    { id: "marta", nombre: "Marta", color: "#005ba9", vino: !!vinieron.marta, bateria: 53, racha: rachaBase + 3 },
    { id: "nayra", nombre: "Nayra", color: "#8a5cf6", yo: persona === "nayra", vino: !!vinieron.nayra, bateria: 40, racha: rachaBase + 1 },
    { id: "lucia", nombre: "Lucía", color: "#d94f7a", yo: persona === "lucia", vino: !!vinieron.lucia, bateria: 0, racha: rachaBase },
  ];
}

const bienvenida = (canjeada = false): Recompensa => ({
  id: "r-bienvenida",
  tipo: "bienvenida",
  titulo: "Café de bienvenida",
  detalle: "Listo en tu primera visita. Recógelo en la tienda.",
  recoger: "tienda",
  caducaDias: 14,
  canjeada,
  codigo: "GO-HOLA",
});

function base(persona: PersonaId = "lucia"): Datos {
  return {
    persona,
    momento: "inicio",
    semanaNum: 1,
    onboarded: false,
    vehiculo: null,
    semana: semanaVacia(),
    visitasTotales: 0,
    racha: 0,
    rachaCrew: 0,
    comodin: true,
    crewNombre: persona === "alex" ? "Crew de Álex" : "Crew de Marta",
    crew: crewDe(persona, { marta: true, nayra: true }),
    puntos: 0,
    ahorroMes: 0,
    recompensas: [],
    semanalElegida: false,
    ultimoPago: null,
    evento: null,
    privacidad: PRIV_DEFECTO,
    rookie: false,
    surtidor: 4,
    story: { activo: false, paso: 0 },
    clean: false,
  };
}

function pagoRepostaje(persona: PersonaId, servicios: Servicio[]): Pago {
  const energia = PERSONAS[persona].vehiculo?.energia ?? "Gasolina 95";
  if (energia === "Eléctrico") {
    return {
      id: "p-" + Date.now(),
      estacion: "DISA Chil",
      surtidor: 2,
      energia: "Recarga rápida",
      importe: 9.8,
      cantidad: 28,
      unidad: "kWh",
      puntos: 6,
      servicios,
      descuento: 0,
      tienda: null,
    };
  }
  const importe = 25;
  const litros = importe / PRECIO_LITRO[energia];
  return {
    id: "p-" + Date.now(),
    estacion: ESTACION_ACTUAL.nombre,
    surtidor: 4,
    energia,
    importe,
    cantidad: litros,
    unidad: "L",
    puntos: Math.round(litros * PUNTOS_POR_LITRO[energia]),
    servicios,
    descuento: 0,
    tienda: null,
  };
}

const MOMENTOS: Record<MomentoId, () => Datos> = {
  inicio: () => base(),

  "dia-0": () => ({
    ...base(),
    momento: "dia-0",
    onboarded: true,
    vehiculo: PERSONAS.lucia.vehiculo,
    recompensas: [bienvenida()],
  }),

  "dia-2": () => ({ ...MOMENTOS["dia-0"](), momento: "dia-2" }),

  "semana-2": () => ({
    ...MOMENTOS["dia-0"](),
    momento: "semana-2",
    semanaNum: 2,
    visitasTotales: 2,
    racha: 1,
    rachaCrew: 1,
    puntos: 17,
    crew: crewDe("lucia", { marta: true, nayra: true }, 1),
    recompensas: [bienvenida(true)],
  }),

  "semana-4": () => ({
    ...MOMENTOS["dia-0"](),
    momento: "semana-4",
    semanaNum: 4,
    visitasTotales: 6,
    semana: { servicios: ["repostaje", "cafe"], bonusCesta: false, conCompra: true },
    racha: 4,
    rachaCrew: 3,
    puntos: 68,
    crew: crewDe("lucia", { marta: true, nayra: true, lucia: true }, 4).map((m) =>
      m.id === "lucia" ? { ...m, bateria: 53 } : m,
    ),
    recompensas: [
      bienvenida(true),
      {
        id: "r-hito-4",
        tipo: "hito",
        titulo: "Lavado completo",
        detalle: "Hito de 4 semanas de racha.",
        recoger: "lavado",
        caducaDias: 14,
        canjeada: false,
        codigo: "GO-RACHA4",
      },
    ],
  }),

  "semana-5": () => {
    const servicios: Servicio[] = ["lavado", "cafe", "repostaje"];
    return {
      ...MOMENTOS["dia-0"](),
      momento: "semana-5",
      semanaNum: 5,
      visitasTotales: 9,
      semana: { servicios, bonusCesta: false, conCompra: true },
      racha: 5,
      rachaCrew: 5,
      puntos: 102,
      ahorroMes: 3.4,
      crew: crewDe("lucia", { marta: true, nayra: true, lucia: true }, 5).map((m) =>
        m.id === "lucia" ? { ...m, bateria: 80 } : { ...m, bateria: 100 },
      ),
      recompensas: [
        bienvenida(true),
        {
          id: "r-crew-5",
          tipo: "crew",
          titulo: recompensaCrew(5),
          detalle: "Meta de Crew cumplida. La misma para todos.",
          recoger: "app",
          caducaDias: 14,
          canjeada: false,
          codigo: "GO-CREW5",
        },
      ],
      ultimoPago: pagoRepostaje("lucia", ["repostaje"]),
    };
  },

  "ano-1": () => ({
    ...MOMENTOS["dia-0"](),
    momento: "ano-1",
    semanaNum: 52,
    visitasTotales: 81,
    semana: { servicios: ["repostaje", "cafe"], bonusCesta: false, conCompra: true },
    racha: 52,
    rachaCrew: 47,
    puntos: 964,
    ahorroMes: 4.1,
    crew: crewDe("lucia", { marta: true, nayra: true, lucia: true }, 52).map((m) =>
      m.id === "lucia" ? { ...m, bateria: 53 } : m,
    ),
    recompensas: [
      bienvenida(true),
      {
        id: "r-hito-52",
        tipo: "hito",
        titulo: "Insignia Año completo",
        detalle: "52 semanas eligiendo DISA.",
        recoger: "app",
        caducaDias: null,
        canjeada: false,
        codigo: "GO-AÑO1",
      },
    ],
  }),

  nayra: () => ({
    ...base("nayra"),
    momento: "nayra",
    onboarded: true,
    semanaNum: 9,
    visitasTotales: 11,
    semana: { servicios: ["cafe"], bonusCesta: false, conCompra: true },
    racha: 9,
    rachaCrew: 8,
    puntos: 21,
    crew: crewDe("nayra", { marta: true, nayra: true, lucia: true }, 8).map((m) =>
      m.id === "nayra" ? { ...m, bateria: 20 } : m,
    ),
  }),

  alex: () => ({
    ...base("alex"),
    momento: "alex",
    onboarded: true,
    vehiculo: PERSONAS.alex.vehiculo,
    semanaNum: 3,
    visitasTotales: 3,
    racha: 2,
    rachaCrew: 2,
    puntos: 12,
    crew: crewDe("alex", { ivan: true }, 2),
  }),
};

// ───────────────────────── Store ─────────────────────────

// localStorage puede fallar (modo incógnito, cookies bloqueadas): nunca rompe la app.
const almacenSeguro: StateStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

let eventoId = 0;

export const useGo = create<Estado>()(
  persist(
    (set, get) => {
      /** Aplica una visita a la semana, la racha, la Crew y lanza el evento de batería. */
      const visitar = (servicios: Servicio[], titulo: string, visitaPrevia: Servicio[] = []) => {
        const s = get();
        const r = registrarVisita(s.semana, servicios, visitaPrevia);
        const racha = r.cuentaRacha ? s.racha + 1 : s.racha;
        const crew = s.crew.map((m) =>
          m.yo ? { ...m, vino: m.vino || r.semana.conCompra, bateria: Math.round(r.despues), racha } : m,
        );
        const todosAntes = s.crew.every((m) => m.vino);
        const todosAhora = crew.every((m) => m.vino);
        const nuevas: Recompensa[] = [];
        if (!todosAntes && todosAhora) {
          nuevas.push({
            id: `r-crew-${s.semanaNum}`,
            tipo: "crew",
            titulo: recompensaCrew(s.semanaNum),
            detalle: "Meta de Crew cumplida. La misma para todos.",
            recoger: s.semanaNum === 2 ? "lavado" : "tienda",
            caducaDias: 14,
            canjeada: false,
            codigo: codigo(),
          });
        }
        // Meta 2: todos con la batería llena → recompensa grande para la Crew.
        const topeAntes = s.crew.every((m) => (m.yo ? r.antes : m.bateria) >= 100);
        const crewTope = !topeAntes && crew.every((m) => m.bateria >= 100);
        if (crewTope) {
          nuevas.push({
            id: `r-crew-tope-${s.semanaNum}`,
            tipo: "crew",
            ...RECOMPENSA_CREW_TOPE,
            recoger: "app",
            caducaDias: 30,
            canjeada: false,
            codigo: codigo(),
          });
        }
        const hito = HITOS_RACHA.find((h) => r.cuentaRacha && h.semanas === racha);
        if (hito) {
          nuevas.push({
            id: `r-hito-${hito.semanas}`,
            tipo: "hito",
            titulo: hito.titulo,
            detalle: `Hito de ${hito.semanas} semanas de racha.`,
            recoger: hito.semanas === 4 ? "lavado" : "app",
            caducaDias: hito.semanas === 52 ? null : 14,
            canjeada: false,
            codigo: codigo(),
          });
        }
        set({
          semana: r.semana,
          racha,
          crew,
          recompensas: [...nuevas, ...get().recompensas],
          rachaCrew: !todosAntes && todosAhora ? s.rachaCrew + 1 : s.rachaCrew,
          visitasTotales: s.visitasTotales + 1,
          evento: { id: ++eventoId, titulo, resultado: r, crewTope },
        });
        return r;
      };

      return {
        ...base(),

        aplicarMomento: (m) => {
          const { story, clean } = get();
          set({ ...MOMENTOS[m](), story, clean });
        },

        completarOnboarding: (v) => set({ onboarded: true, vehiculo: v, recompensas: [bienvenida()] }),

        setSurtidor: (n) => set({ surtidor: n }),

        pagar: () => {
          const s = get();
          const fuel: Servicio = s.vehiculo?.energia === "Eléctrico" ? "recarga" : "repostaje";
          const servicios: Servicio[] = s.visitasTotales === 0 ? ["primeraVisita", fuel] : [fuel];
          const pago = pagoRepostaje(s.persona, servicios);
          pago.surtidor = s.vehiculo?.energia === "Eléctrico" ? pago.surtidor : s.surtidor;
          // Una recompensa de descuento activa se aplica sola al pagar desde la app.
          const dto = s.recompensas.find((r) => r.id.startsWith("r-sem-dto") && !r.canjeada);
          if (dto && pago.unidad === "L") pago.descuento = Math.round(pago.cantidad * 0.06 * 100) / 100;
          set({
            ultimoPago: pago,
            puntos: s.puntos + pago.puntos,
            ahorroMes: s.ahorroMes + pago.descuento,
            recompensas: dto ? s.recompensas.map((r) => (r === dto ? { ...r, canjeada: true } : r)) : s.recompensas,
          });
          visitar(servicios, fuel === "recarga" ? "Recarga completada" : "Repostaje completado");
        },

        comprarEnTienda: () => {
          const s = get();
          if (!s.ultimoPago || s.ultimoPago.tienda) return;
          const tienda = { importe: 3.2, puntos: 3 };
          set({ ultimoPago: { ...s.ultimoPago, tienda }, puntos: s.puntos + tienda.puntos });
          visitar(["tienda"], "Compra en tienda", s.ultimoPago.servicios);
        },

        simularCombo: () => {
          const fuel: Servicio = get().vehiculo?.energia === "Eléctrico" ? "recarga" : "repostaje";
          visitar([fuel, "tienda"], "Combo surtidor + tienda");
        },

        simularServicio: (serv, titulo) => {
          visitar([serv], titulo ?? "Visita registrada");
        },

        elegirRecompensa: (opcionId) => {
          const s = get();
          const op = OPCIONES_SEMANALES[s.persona].find((o) => o.id === opcionId);
          if (!op || s.semanalElegida) return;
          set({
            semanalElegida: true,
            puntos: op.icono === "puntos" ? s.puntos + 50 : s.puntos,
            recompensas: [
              {
                id: `r-sem-${op.id}-${s.semanaNum}`,
                tipo: "semanal",
                titulo: op.titulo,
                detalle: op.detalle,
                recoger: op.recoger,
                caducaDias: 14,
                canjeada: op.icono === "puntos",
                codigo: codigo(),
              },
              ...s.recompensas,
            ],
          });
        },

        canjear: (id) =>
          set((s) => ({ recompensas: s.recompensas.map((r) => (r.id === id ? { ...r, canjeada: true } : r)) })),

        activarRookie: () =>
          set((s) => ({
            rookie: true,
            recompensas: [
              { id: "r-rookie-cafe", tipo: "rookie", titulo: "Café gratis", detalle: "Pack Rookie. Recógelo en la tienda.", recoger: "tienda", caducaDias: 30, canjeada: false, codigo: "GO-ROOK1" },
              { id: "r-rookie-lavado", tipo: "rookie", titulo: "Un lavado", detalle: "Pack Rookie.", recoger: "lavado", caducaDias: 30, canjeada: false, codigo: "GO-ROOK2" },
              { id: "r-rookie-dto", tipo: "rookie", titulo: "Descuento en tu primer repostaje", detalle: "Pack Rookie. Se aplica solo al pagar desde la app.", recoger: "app", caducaDias: 30, canjeada: false, codigo: "GO-ROOK3" },
              ...s.recompensas,
            ],
          })),

        setPrivacidad: (k, v) => set((s) => ({ privacidad: { ...s.privacidad, [k]: v } })),

        borrarMatricula: () => set((s) => ({ privacidad: { ...s.privacidad, matricula: false } })),

        limpiarEvento: () => set({ evento: null }),

        setStory: (st) => set((s) => ({ story: { ...s.story, ...st } })),

        setClean: (v) => set({ clean: v }),
      };
    },
    {
      name: "disa-go-v1",
      storage: createJSONStorage(() => almacenSeguro),
      skipHydration: true,
      // El aviso de la última visita no se guarda.
      partialize: (s) => ({ ...s, evento: null }),
    },
  ),
);

export const MOMENTOS_IDS = Object.keys(MOMENTOS) as MomentoId[];

/** Selectores derivados. */
export const usePersona = () => PERSONAS[useGo((s) => s.persona)];
export const useBateria = () => bateria(useGo((s) => s.semana));
export const recompensaCrew = (semanaNum: number) =>
  RECOMPENSA_CREW_SEMANA[semanaNum] ?? "Café para toda la Crew";
