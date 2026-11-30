"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MlMap, Marker } from "maplibre-gl";
import { CORREDORES, ESTACIONES_PANEL, OBJETIVO, datosEstacion, type Escenario } from "@/lib/panel";

// Mapa base: OpenFreeMap (gratis, sin clave) con datos de OpenStreetMap.
const ESTILO = "https://tiles.openfreemap.org/styles/dark";
// El worker de MapLibre se sirve desde /public (el empaquetador no lo resuelve solo)
const WORKER = "/maplibre/maplibre-gl-worker-6.17.0.mjs";
const ISLA: [[number, number], [number, number]] = [
  [-15.84, 27.735],
  [-15.355, 28.185],
];

// Dónde va la señal de cada carretera (fracción del recorrido), lejos de las estaciones
const ETIQUETA: Record<string, number> = { "GC-1": 0.36, "GC-2": 0.62, "GC-3": 0.08, "GC-15": 0.5 };

const Y = "#fdc528";
const AZUL = "#3b8fd8";
const NAVY = "#0a2543";

// ---------- flujo animado: puntos que recorren cada corredor ----------
type Ruta = { id: string; pts: [number, number][]; acc: number[]; largo: number };
const RUTAS: Ruta[] = CORREDORES.map((c) => {
  const acc = [0];
  for (let i = 1; i < c.puntos.length; i++) {
    const [a, b] = [c.puntos[i - 1], c.puntos[i]];
    acc.push(acc[i - 1] + Math.hypot((b[0] - a[0]) * 0.883, b[1] - a[1]));
  }
  return { id: c.id, pts: c.puntos, acc, largo: acc[acc.length - 1] };
});
function puntoEn(r: Ruta, f: number): [number, number] {
  const d = f * r.largo;
  let i = 1;
  while (i < r.acc.length - 1 && r.acc[i] < d) i++;
  const t = (d - r.acc[i - 1]) / (r.acc[i] - r.acc[i - 1] || 1);
  const [a, b] = [r.pts[i - 1], r.pts[i]];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
// Cuántos "jóvenes" se ven a la vez en cada corredor: proporcional a su cuota
const VIAJEROS = CORREDORES.flatMap((c, ci) =>
  Array.from({ length: Math.round(c.cuota * 110) }, (_, k) => ({
    ruta: ci,
    fase: (k * 0.6180339887) % 1, // reparto uniforme sin amontonar
    ida: k % 2 === 0,
    vel: 0.035 + ((k * 37) % 10) * 0.004, // vueltas por segundo ≈ lento
  })),
);

function flujo(t: number) {
  return {
    type: "FeatureCollection" as const,
    features: VIAJEROS.map((v) => {
      const r = RUTAS[v.ruta];
      const largoRel = r.largo / RUTAS[0].largo; // los cortos se recorren antes
      let f = (v.fase + (t * v.vel) / Math.max(0.35, largoRel)) % 1;
      if (!v.ida) f = 1 - f;
      return { type: "Feature" as const, properties: { id: r.id }, geometry: { type: "Point" as const, coordinates: puntoEn(r, f) } };
    }),
  };
}

const lineas = {
  type: "FeatureCollection" as const,
  features: CORREDORES.map((c) => ({
    type: "Feature" as const,
    properties: { id: c.id, ancho: 3 + c.cuota * 14 },
    geometry: { type: "LineString" as const, coordinates: c.puntos },
  })),
};

type Marcas = Record<string, { m: Marker; el: HTMLDivElement }>;
function pintar(marcas: Marcas, { semana, esc, sel }: { semana: number; esc: Escenario; sel: string }) {
  ESTACIONES_PANEL.filter((s) => s.piloto).forEach((s) => {
    const k = marcas[s.id];
    if (!k) return;
    const d = datosEstacion(s, semana, esc);
    const r = Math.round(9 + Math.sqrt(d.visitasSemana) * 1.5);
    const on = sel === s.id;
    k.el.style.width = `${r}px`;
    k.el.style.height = `${r}px`;
    k.el.style.background = d.extra >= OBJETIVO ? Y : AZUL;
    k.el.style.boxShadow = on ? "0 0 0 3px #fff, 0 0 14px 4px rgba(255,255,255,.55)" : `0 0 0 1.5px ${NAVY}`;
    k.el.style.zIndex = on ? "2" : "1";
  });
}

export default function MapaReal({
  semana,
  esc,
  sel,
  setSel,
  corr,
  onFallo,
}: {
  semana: number;
  esc: Escenario;
  sel: string;
  setSel: (id: string) => void;
  corr: string | null;
  onFallo: () => void;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<MlMap | null>(null);
  const marcas = useRef<Marcas>({});
  const estado = useRef({ semana, esc, sel });
  const setSelRef = useRef(setSel);
  const onFalloRef = useRef(onFallo);
  useEffect(() => {
    setSelRef.current = setSel;
    onFalloRef.current = onFallo;
  });

  // Crear el mapa una sola vez
  useEffect(() => {
    let vivo = true;
    let raf = 0;
    let cargado = false;
    const reloj = setTimeout(() => {
      if (!cargado) onFalloRef.current(); // sin internet: se usa el esquema
    }, 9000);

    (async () => {
      const ml = await import("maplibre-gl");
      if (!vivo || !caja.current) return;
      ml.setWorkerUrl(WORKER);
      const map = new ml.Map({
        container: caja.current,
        style: ESTILO,
        bounds: ISLA,
        fitBoundsOptions: { padding: 12 },
        interactive: false,
        attributionControl: false, // los créditos van en una línea propia, abajo
      });
      mapa.current = map;
      map.on("error", (e) => {
        if (!cargado) console.warn("[panel] mapa:", e.error?.message);
      });

      map.on("load", () => {
        cargado = true;
        clearTimeout(reloj);
        // Isla clara sobre mar azul marino, en la paleta del panel
        for (const l of map.getStyle().layers) {
          const id = l.id.toLowerCase();
          try {
            if (l.type === "background") map.setPaintProperty(l.id, "background-color", "#24507f");
            else if (l.type === "fill" && id.includes("water")) map.setPaintProperty(l.id, "fill-color", "#081d36");
            else if (l.type === "fill" && /(landcover|landuse|park|wood|grass|sand)/.test(id)) map.setPaintProperty(l.id, "fill-opacity", 0.18);
            else if (l.type === "line" && /(road|highway|transportation|motorway|trunk|primary|street)/.test(id)) map.setPaintProperty(l.id, "line-opacity", 0.45);
            else if (l.type === "symbol" && /(place|town|city|village)/.test(id)) {
              map.setPaintProperty(l.id, "text-color", "#dce7f5");
              map.setPaintProperty(l.id, "text-halo-color", "#0a2543");
            }
          } catch {
            /* capa sin esa propiedad */
          }
        }
        map.addSource("corredores", { type: "geojson", data: lineas });
        map.addLayer({
          id: "corredores-halo",
          type: "line",
          source: "corredores",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": Y, "line-width": ["*", ["get", "ancho"], 2.2], "line-opacity": 0.16, "line-blur": 6 },
        });
        map.addLayer({
          id: "corredores",
          type: "line",
          source: "corredores",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": Y, "line-width": ["get", "ancho"], "line-opacity": 0.6 },
        });
        map.addSource("flujo", { type: "geojson", data: flujo(0) });
        map.addLayer({
          id: "flujo-halo",
          type: "circle",
          source: "flujo",
          paint: { "circle-radius": 6, "circle-color": Y, "circle-opacity": 0.25, "circle-blur": 1 },
        });
        map.addLayer({
          id: "flujo",
          type: "circle",
          source: "flujo",
          paint: { "circle-radius": 2.4, "circle-color": "#fff7d6" },
        });

        // Estaciones: marcadores HTML (el clic funciona aunque el panel esté escalado)
        ESTACIONES_PANEL.forEach((s) => {
          const el = document.createElement("div");
          if (s.piloto) {
            el.style.cssText = "border-radius:999px;cursor:pointer;transition:all .5s;box-shadow:0 0 0 1.5px " + NAVY;
            el.title = s.nombre;
            el.addEventListener("click", () => setSelRef.current(s.id));
          } else {
            el.style.cssText = `width:9px;height:9px;border-radius:999px;border:2px solid #9fb3cc;background:${NAVY};pointer-events:none`;
          }
          const m = new ml.Marker({ element: el }).setLngLat([s.lon, s.lat]).addTo(map);
          marcas.current[s.id] = { m, el };
        });
        pintar(marcas.current, estado.current);

        // Etiquetas de carretera, como una señal
        CORREDORES.forEach((c) => {
          const r = RUTAS.find((x) => x.id === c.id)!;
          const el = document.createElement("div");
          el.textContent = c.id === "GC-15" ? "GC-4 · GC-15" : c.id;
          el.style.cssText = `background:${Y};color:${NAVY};font:800 12px/1 var(--font-display),sans-serif;padding:3px 7px 2px;border-radius:5px;border:1.5px solid ${NAVY};letter-spacing:.02em;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,.4)`;
          new ml.Marker({ element: el }).setLngLat(puntoEn(r, ETIQUETA[c.id] ?? 0.5)).addTo(map);
        });


        const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const t0 = performance.now();
        const tick = (now: number) => {
          (map.getSource("flujo") as GeoJSONSource | undefined)?.setData(flujo((now - t0) / 1000));
          raf = requestAnimationFrame(tick);
        };
        if (!reducido) raf = requestAnimationFrame(tick);
      });
    })().catch(() => onFalloRef.current());

    return () => {
      vivo = false;
      clearTimeout(reloj);
      cancelAnimationFrame(raf);
      mapa.current?.remove();
      mapa.current = null;
      marcas.current = {};
    };
  }, []);

  // Tamaño y color de cada estación según la semana y el escenario
  useEffect(() => {
    estado.current = { semana, esc, sel };
    pintar(marcas.current, estado.current);
  }, [semana, esc, sel]);

  // Resaltar el corredor que se señala en la lista
  useEffect(() => {
    const map = mapa.current;
    if (!map || !map.getLayer("corredores")) return;
    const op = corr === null ? 0.6 : ["case", ["==", ["get", "id"], corr], 0.95, 0.12];
    const fl = corr === null ? 1 : ["case", ["==", ["get", "id"], corr], 1, 0.15];
    map.setPaintProperty("corredores", "line-opacity", op as never);
    map.setPaintProperty("flujo", "circle-opacity", fl as never);
    map.setPaintProperty("flujo-halo", "circle-opacity", (corr === null ? 0.25 : ["case", ["==", ["get", "id"], corr], 0.35, 0.03]) as never);
  }, [corr]);

  return (
    <div className="relative">
      <div ref={caja} className="aspect-[526/540] w-full overflow-hidden rounded-2xl bg-[#081d36]" aria-label="Mapa de Gran Canaria con las estaciones del piloto y los corredores" role="img" />
      <p className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10.5px] text-white/55">© OpenFreeMap · © OpenMapTiles · © colaboradores de OpenStreetMap</p>
    </div>
  );
}
