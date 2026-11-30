"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AlertTriangle, CheckCircle2, Lightbulb, Pause, Play, ShieldCheck } from "lucide-react";
import {
  CORREDORES,
  COSTA_PATH,
  ESTACIONES_PANEL,
  MAPA,
  OBJETIVO,
  PRESUPUESTO,
  SEMANAS,
  cesta,
  control,
  datosEstacion,
  pathDe,
  piloto,
  resumen,
  xy,
  type Escenario,
} from "@/lib/panel";

// Mapa real (MapLibre): solo en el navegador
const MapaReal = dynamic(() => import("@/components/MapaReal"), { ssr: false });

// ---------- formato ----------
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const dec = (n: number, d = 1) => n.toFixed(d).replace(".", ",");
const pct = (n: number) => `${Math.round(n * 100)} %`;
const eur = (n: number) => `${dec(n, 2)} €`;

const NAVY = "#0a2543";
const Y = "#fdc528";
const AZUL = "#3b8fd8";
const NARANJA = "#ffb48a";

// Escenario fijo de 1920 × 1080 que se escala a la pantalla (como el deck),
// para que en el proyector se vea igual con cualquier resolución.
const STAGE_W = 1920;
const STAGE_H = 1080;
function useEscala() {
  const [s, setS] = useState<number | null>(null);
  useEffect(() => {
    const f = () => setS(window.innerWidth >= 1024 ? Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H) : null);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return s;
}

export default function Panel() {
  const [semana, setSemana] = useState(8);
  const [esc, setEsc] = useState<Escenario>("funciona");
  const [play, setPlay] = useState(false);
  const [sel, setSel] = useState("P05");
  const [corr, setCorr] = useState<string | null>(null);
  const [sinMapa, setSinMapa] = useState(false); // sin internet → esquema
  const escala = useEscala();
  const desk = escala !== null;

  // Enlaces directos para la demo: /panel?semana=12&escenario=corto
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const w = Number(q.get("semana"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- solo al cargar, desde la URL
    if (w >= 1 && w <= SEMANAS) setSemana(w);
    if (q.get("escenario") === "corto") setEsc("corto");
  }, []);

  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => {
      setSemana((s) => {
        if (s >= SEMANAS) {
          setPlay(false);
          return s;
        }
        return s + 1;
      });
    }, 800);
    return () => clearInterval(t);
  }, [play]);

  // Flechas: semana anterior / siguiente.
  // Dentro de la presentación (iframe), AvPág / RePág / espacio pasan de diapositiva
  // en el deck, para que el mando a distancia siga funcionando.
  useEffect(() => {
    const embebido = window.parent !== window;
    const aviso = (msg: object) => window.parent.postMessage({ disaGo: true, ...msg }, "*");
    if (embebido) aviso({ tipo: "panel-listo" });
    const k = (e: KeyboardEvent) => {
      if (embebido && (e.key === "PageDown" || e.key === " ")) {
        e.preventDefault();
        aviso({ tipo: "nav", dir: 1 });
        return;
      }
      if (embebido && e.key === "PageUp") {
        e.preventDefault();
        aviso({ tipo: "nav", dir: -1 });
        return;
      }
      if (embebido && e.key === "Escape") return aviso({ tipo: "salir" });
      if (e.key === "ArrowRight" || e.key === "PageDown") setSemana((s) => Math.min(SEMANAS, s + 1));
      if (e.key === "ArrowLeft" || e.key === "PageUp") setSemana((s) => Math.max(1, s - 1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const r = useMemo(() => resumen(semana, esc), [semana, esc]);
  const ok = r.extra >= OBJETIVO;

  const contenido = (
    <div className={`flex flex-col gap-4 ${desk ? "h-full px-8 py-6" : "px-4 py-4"}`}>
      {/* ---------- cabecera ---------- */}
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-[34px] font-extrabold italic leading-none">
            DISA <span style={{ color: Y }}>GO</span>
          </span>
          <span className="font-display text-[26px] font-bold uppercase tracking-wide text-white/90">Panel del piloto</span>
        </div>
        <span className="text-[15px] text-white/70">Gran Canaria · 20 estaciones con DISA GO + 20 de control · 12 semanas</span>
        <span className="rounded-full border-2 px-3 py-1 text-[13px] font-bold uppercase tracking-[0.12em]" style={{ borderColor: "#f08a4b", color: NARANJA }}>
          Datos sintéticos de demostración
        </span>

        <div className="ml-auto flex flex-wrap items-center gap-3">
          <div className="flex overflow-hidden rounded-full border border-white/20 text-[14px] font-semibold">
            {(
              [
                ["funciona", "El piloto funciona"],
                ["corto", "Se queda corto"],
              ] as const
            ).map(([k, t]) => (
              <button
                key={k}
                onClick={() => setEsc(k)}
                className="px-4 py-2 transition-colors"
                style={esc === k ? { background: Y, color: NAVY } : { color: "rgba(255,255,255,.75)" }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 rounded-full border border-white/20 py-1.5 pl-2 pr-4">
            <button
              onClick={() => {
                if (!play && semana >= SEMANAS) setSemana(1);
                setPlay((p) => !p);
              }}
              aria-label={play ? "Pausar" : "Reproducir las 12 semanas"}
              className="grid size-8 place-items-center rounded-full"
              style={{ background: Y, color: NAVY }}
            >
              {play ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
            </button>
            <label className="flex items-center gap-3 text-[14px] text-white/80">
              <span className="w-[118px] font-display text-[22px] font-bold italic text-white">
                Semana {semana}
                <span className="text-white/50"> / {SEMANAS}</span>
              </span>
              <input
                type="range"
                min={1}
                max={SEMANAS}
                value={semana}
                onChange={(e) => {
                  setPlay(false);
                  setSemana(Number(e.target.value));
                }}
                className="w-40"
                style={{ accentColor: Y }}
                aria-label="Semana del piloto"
              />
            </label>
          </div>
        </div>
      </header>

      {/* ---------- cuerpo ---------- */}
      <main className={`grid min-h-0 flex-1 gap-4 ${desk ? "grid-cols-[1.12fr_1fr]" : "grid-cols-1"}`}>
        <div className="flex min-h-0 flex-col gap-4">
          {/* ① Vuelven */}
          <Card n="1" titulo="¿Vuelven más?" sub="Lo que decide el piloto: visitas de cada joven activo frente a las estaciones de control">
            <div className={`grid gap-5 ${desk ? "grid-cols-[270px_1fr]" : "grid-cols-1"}`}>
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/60">Visitas extra al mes por joven</p>
                  <p className="font-display text-[80px] font-extrabold italic leading-[0.95]" style={{ color: ok ? Y : NARANJA }}>
                    +{dec(r.extra)}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-[16px]">
                    {ok ? <CheckCircle2 className="size-5 text-[#4ade80]" /> : <AlertTriangle className="size-5" style={{ color: NARANJA }} />}
                    <span>
                      Objetivo <b>{dec(OBJETIVO)}</b> · {ok ? "superado" : "por debajo"}
                    </span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Mini k="Con DISA GO" v={`${dec(piloto(semana, esc))} /mes`} c={Y} />
                  <Mini k="Control" v={`${dec(control(semana))} /mes`} c="#9fb3cc" />
                </div>
              </div>
              <Grafico semana={semana} esc={esc} />
            </div>
            <div className={`mt-3 grid gap-3 ${desk ? "grid-cols-3" : "grid-cols-1 sm:grid-cols-3"}`}>
              <Retorno t="Retorno a 30 días" d={r.ret30} desde={5} />
              <Retorno t="Retorno a 60 días" d={r.ret60} desde={9} />
              <Retorno t="Retorno a 90 días" d={null} desde={13} />
            </div>
          </Card>

          <div className={`grid flex-1 gap-4 ${desk ? "grid-cols-2" : "grid-cols-1 md:grid-cols-2"}`}>
            {/* ② Cuesta */}
            <Card n="2" titulo="¿Cuánto cuesta?" sub="Recompensas: cafés, lavados y planes con partners">
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-display text-[46px] font-extrabold italic leading-none">{miles(r.gastado)} €</p>
                  <p className="text-[14px] text-white/65">gastado, de {miles(PRESUPUESTO)} € de presupuesto</p>
                </div>
                <p className="pb-1 text-[14px] text-white/65">{pct(r.gastado / PRESUPUESTO)}</p>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (r.gastado / PRESUPUESTO) * 100)}%`, background: Y }} />
              </div>
              <dl className="mt-3 space-y-2 text-[15px]">
                <Fila k="Coste por joven y mes" v={eur(r.costeMes)} />
                <Fila k="Margen extra por joven y mes" v={eur(r.margenMes)} hint={`${dec(r.extra)} visitas extra × 2,05 €`} />
              </dl>
              <div className="mt-3 flex items-center justify-between rounded-2xl px-4 py-3" style={{ background: r.retorno >= 1 ? "rgba(253,197,40,.14)" : "rgba(240,138,75,.16)" }}>
                <p className="text-[14px] leading-snug text-white/80">
                  Por cada euro en
                  <br />
                  recompensas vuelven
                </p>
                <p className="font-display text-[40px] font-extrabold italic leading-none" style={{ color: r.retorno >= 1 ? Y : NARANJA }}>
                  {eur(r.retorno)}
                </p>
              </div>
            </Card>

            {/* ③ Engancha */}
            <Card n="3" titulo="¿Engancha?" sub="Hábito, Crew y visitas con más de un servicio">
              <div className="grid grid-cols-3 gap-2">
                <Big k="Jóvenes activos" v={miles(r.activos)} />
                <Big k="Crews activas" v={miles(r.crews)} />
                <Big k="Mantienen la racha" v={pct(r.racha)} />
              </div>
              <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.1em] text-white/60">
                Visitas con más de un servicio: <span style={{ color: Y }}>{pct(r.cesta)}</span>
                <span className="text-white/50"> · control {pct(r.cestaControl)}</span>
              </p>
              <div className="mt-2 flex h-6 overflow-hidden rounded-lg">
                {cesta(esc).map((c) => (
                  <div key={c.k} className="h-full transition-all duration-500" style={{ width: `${c.v * 100}%`, background: c.c }} title={`${c.k}: ${pct(c.v)}`} />
                ))}
              </div>
              <ul className="mt-2.5 space-y-1 text-[14px] text-white/80">
                {cesta(esc).map((c) => (
                  <li key={c.k} className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-sm" style={{ background: c.c }} />
                    <span className="flex-1">{c.k}</span>
                    <span className="tabular-nums text-white">{pct(c.v)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        {/* ④ Mapa */}
        <Card n="4" titulo="¿Por dónde se mueven?" sub="Siempre agregado: nunca se ve a una persona, solo zonas con 20 jóvenes o más">
          <div className={`grid gap-4 ${desk ? "grid-cols-[1fr_270px]" : "grid-cols-1"}`}>
            {sinMapa ? (
              <Mapa semana={semana} esc={esc} sel={sel} setSel={setSel} corr={corr} />
            ) : (
              <MapaReal semana={semana} esc={esc} sel={sel} setSel={setSel} corr={corr} onFallo={() => setSinMapa(true)} />
            )}
            <div className="flex flex-col gap-3">
              <Estacion id={sel} semana={semana} esc={esc} />
              <ul className="space-y-2 rounded-2xl bg-white/[0.04] px-4 py-3 text-[13.5px] text-white/80">
                <li className="flex items-center gap-2.5">
                  <span className="size-3.5 rounded-full" style={{ background: Y }} /> Piloto · ≥ 1,2 visitas extra
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="size-3.5 rounded-full" style={{ background: AZUL }} /> Piloto · por debajo de 1,2
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="size-3 rounded-full border-2 border-[#9fb3cc]" /> Control, sin DISA GO
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-1.5 w-5 rounded-full" style={{ background: Y, opacity: 0.6 }} /> Corredor: grosor = trayectos
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="size-2 rounded-full bg-[#fff7d6] shadow-[0_0_6px_2px_rgba(253,197,40,.6)]" /> Jóvenes en movimiento (simulado)
                </li>
                <li className="text-white/55">Tamaño del círculo = visitas Gen Z por semana</li>
              </ul>
              <div className="rounded-2xl border border-[#fdc528]/40 bg-[#fdc528]/10 px-4 py-3">
                <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.1em]" style={{ color: Y }}>
                  <Lightbulb className="size-4" /> Lo que diría el mapa
                </p>
                <p className="mt-1.5 text-[14.5px] leading-snug text-white/90">
                  El <b>64 %</b> de los trayectos Gen Z pasa por la <b>GC-1</b> o la <b>GC-3</b>. Ahí iría el próximo cargador rápido o la próxima cafetería, con datos y no a ciegas.
                </p>
              </div>
            </div>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {CORREDORES.map((c) => (
              <li
                key={c.id}
                onMouseEnter={() => setCorr(c.id)}
                onMouseLeave={() => setCorr(null)}
                className="flex cursor-default items-center gap-3 rounded-xl px-3 py-2 transition-colors"
                style={{ background: corr === c.id ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.05)" }}
              >
                <span className="w-14 font-display text-[26px] font-extrabold italic tabular-nums" style={{ color: Y }}>
                  {pct(c.cuota)}
                </span>
                <span className="flex-1">
                  <span className="block text-[14.5px] font-semibold">{c.nombre}</span>
                  <span className="block text-[12.5px] text-white/60">{c.detalle}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] text-white/45">% de los trayectos Gen Z que pasan por una estación del piloto · carreteras reales, estaciones aproximadas por barrio · mapa © OpenFreeMap, © OpenStreetMap</p>
        </Card>
      </main>

      {/* ---------- regla de parada ---------- */}
      <Parada semana={semana} esc={esc} ok={ok} extra={r.extra} gastado={r.gastado} />

      <footer className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[12.5px] text-white/45">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-4" /> Datos seudonimizados y agregados: ni la Crew ni DISA ven el recorrido de una persona.
        </span>
        <span>Mismos supuestos que la presentación: 2,05 € de margen por visita · objetivo 1,2 visitas extra al mes · ← → cambia de semana</span>
        <Link href="/" className="ml-auto underline underline-offset-2 hover:text-white">
          Volver a la app
        </Link>
      </footer>
    </div>
  );

  return (
    <div
      className={`min-h-dvh text-white ${desk ? "h-dvh overflow-hidden" : ""}`}
      style={{ background: `radial-gradient(1200px 700px at 80% -10%, #12406f 0%, ${NAVY} 55%)` }}
    >
      {desk ? (
        <div
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${escala})`,
            transformOrigin: "top left",
            marginLeft: `calc((100vw - ${STAGE_W * escala}px) / 2)`,
            marginTop: `calc((100dvh - ${STAGE_H * escala}px) / 2)`,
          }}
        >
          {contenido}
        </div>
      ) : (
        contenido
      )}
    </div>
  );
}

// ---------- piezas ----------
function Card({ n, titulo, sub, children }: { n: string; titulo: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.045] p-5">
      <header className="mb-3 flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg font-display text-[22px] font-extrabold italic" style={{ background: Y, color: NAVY }}>
          {n}
        </span>
        <div>
          <h2 className="font-display text-[28px] font-extrabold italic leading-none">{titulo}</h2>
          <p className="mt-1 text-[14px] text-white/60">{sub}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

function Mini({ k, v, c }: { k: string; v: string; c: string }) {
  return (
    <div className="rounded-xl bg-white/[0.06] px-3 py-2">
      <p className="flex items-center gap-1.5 text-[12.5px] text-white/65">
        <span className="size-2.5 rounded-full" style={{ background: c }} />
        {k}
      </p>
      <p className="font-display text-[24px] font-bold italic">{v}</p>
    </div>
  );
}

function Big({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
      <p className="font-display text-[36px] font-extrabold italic leading-none tabular-nums">{v}</p>
      <p className="mt-1 text-[13px] text-white/65">{k}</p>
    </div>
  );
}

function Fila({ k, v, hint }: { k: string; v: string; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2">
      <dt className="text-white/80">
        {k}
        {hint && <span className="block text-[12.5px] text-white/50">{hint}</span>}
      </dt>
      <dd className="font-display text-[24px] font-bold italic tabular-nums">{v}</dd>
    </div>
  );
}

function Retorno({ t, d, desde }: { t: string; d: { piloto: number; control: number } | null; desde: number }) {
  return (
    <div className="rounded-xl bg-white/[0.06] px-4 py-2.5">
      <p className="text-[12.5px] font-semibold uppercase tracking-[0.1em] text-white/60">{t}</p>
      {d ? (
        <p className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-[32px] font-extrabold italic leading-none" style={{ color: Y }}>
            {pct(d.piloto)}
          </span>
          <span className="text-[14px] text-white/60">vs {pct(d.control)} control</span>
        </p>
      ) : (
        <p className="mt-1.5 text-[14px] text-white/50">{desde > SEMANAS ? "Se mide al cerrar el piloto" : `Se puede medir desde la semana ${desde}`}</p>
      )}
    </div>
  );
}

function Grafico({ semana, esc }: { semana: number; esc: Escenario }) {
  const W = 640;
  const H = 230;
  const pad = { l: 40, r: 16, t: 22, b: 28 };
  const y0 = 1.5;
  const y1 = 4.0;
  const X = (w: number) => pad.l + ((w - 1) / (SEMANAS - 1)) * (W - pad.l - pad.r);
  const Yv = (v: number) => pad.t + (1 - (v - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const weeks = Array.from({ length: SEMANAS }, (_, i) => i + 1);
  const linea = (f: (w: number) => number, hasta: number) =>
    weeks
      .filter((w) => w <= hasta)
      .map((w, i) => `${i ? "L" : "M"}${X(w).toFixed(1)} ${Yv(f(w)).toFixed(1)}`)
      .join(" ");
  const fp = (w: number) => piloto(w, esc);
  const obj = (w: number) => control(w) + OBJETIVO;
  const gap = fp(semana) - control(semana);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Visitas al mes por joven: DISA GO frente a control">
      {[1.5, 2, 2.5, 3, 3.5, 4].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={Yv(v)} y2={Yv(v)} stroke="rgba(255,255,255,.08)" />
          <text x={pad.l - 8} y={Yv(v) + 4} textAnchor="end" fontSize="12" fill="rgba(255,255,255,.5)">
            {dec(v)}
          </text>
        </g>
      ))}
      {weeks.map((w) => (
        <text key={w} x={X(w)} y={H - 6} textAnchor="middle" fontSize="12" fill={w === semana ? "#fff" : "rgba(255,255,255,.45)"} fontWeight={w === semana ? 700 : 400}>
          S{w}
        </text>
      ))}
      {/* objetivo: control + 1,2 */}
      <path d={linea(obj, SEMANAS)} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1.5" strokeDasharray="5 5" />
      <text x={W - pad.r} y={Yv(obj(SEMANAS)) + 18} textAnchor="end" fontSize="12.5" fill="rgba(255,255,255,.7)">
        objetivo: control + 1,2
      </text>
      {/* futuro, en tenue */}
      <path d={linea(control, SEMANAS)} fill="none" stroke="rgba(159,179,204,.16)" strokeWidth="3" />
      <path d={linea(fp, SEMANAS)} fill="none" stroke="rgba(253,197,40,.13)" strokeWidth="3" />
      {/* hasta la semana actual */}
      <path d={linea(control, semana)} fill="none" stroke="#9fb3cc" strokeWidth="3" strokeLinejoin="round" />
      <path d={linea(fp, semana)} fill="none" stroke={Y} strokeWidth="4" strokeLinejoin="round" />
      {/* hueco en la semana actual */}
      <line x1={X(semana)} x2={X(semana)} y1={Yv(fp(semana))} y2={Yv(control(semana))} stroke="#fff" strokeWidth="1.5" strokeDasharray="2 3" />
      <circle cx={X(semana)} cy={Yv(control(semana))} r="5" fill="#9fb3cc" />
      <circle cx={X(semana)} cy={Yv(fp(semana))} r="6.5" fill={Y} stroke={NAVY} strokeWidth="2" />
      <text
        x={X(semana) + (semana > 9 ? -10 : 10)}
        y={(Yv(fp(semana)) + Yv(control(semana))) / 2 + 5}
        textAnchor={semana > 9 ? "end" : "start"}
        fontSize="15"
        fontWeight="700"
        fill="#fff"
      >
        +{dec(gap)} visitas
      </text>
      <text x={pad.l} y={12} fontSize="12" fill="rgba(255,255,255,.5)">
        visitas al mes por joven
      </text>
    </svg>
  );
}

function Mapa({ semana, esc, sel, setSel, corr }: { semana: number; esc: Escenario; sel: string; setSel: (id: string) => void; corr: string | null }) {
  return (
    <svg viewBox={`0 0 ${MAPA.w} ${MAPA.h}`} className="h-auto w-full rounded-2xl" style={{ background: "#0d3158" }} role="img" aria-label="Mapa de Gran Canaria con las estaciones del piloto y los corredores">
      <path d={COSTA_PATH} fill="#173f6b" stroke="#2c5e92" strokeWidth="1.5" strokeLinejoin="round" />
      {CORREDORES.map((c) => (
        <path
          key={c.id}
          d={pathDe(c.puntos)}
          fill="none"
          stroke={Y}
          strokeOpacity={corr === null ? 0.5 : corr === c.id ? 0.95 : 0.12}
          strokeWidth={3 + c.cuota * 22}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-[stroke-opacity] duration-300"
        />
      ))}
      {ESTACIONES_PANEL.filter((s) => !s.piloto).map((s) => {
        const [x, y] = xy(s.lon, s.lat);
        return <circle key={s.id} cx={x} cy={y} r="4" fill={NAVY} stroke="#9fb3cc" strokeWidth="1.6" />;
      })}
      {ESTACIONES_PANEL.filter((s) => s.piloto).map((s) => {
        const [x, y] = xy(s.lon, s.lat);
        const d = datosEstacion(s, semana, esc);
        const rr = 3.5 + Math.sqrt(d.visitasSemana) * 0.75;
        const on = sel === s.id;
        return (
          <g key={s.id} onClick={() => setSel(s.id)} className="cursor-pointer">
            <circle cx={x} cy={y} r={rr + 5} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={rr}
              fill={d.extra >= OBJETIVO ? Y : AZUL}
              stroke={on ? "#fff" : NAVY}
              strokeWidth={on ? 3 : 1.5}
              className="transition-all duration-500"
            />
          </g>
        );
      })}
      {CORREDORES.map((c) => {
        const [x, y] = xy(...c.etiqueta);
        return (
          <text key={c.id} x={x} y={y} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" opacity={corr === null || corr === c.id ? 0.95 : 0.3} style={{ paintOrder: "stroke" }} stroke={NAVY} strokeWidth="3">
            {c.id}
          </text>
        );
      })}
      <text x={MAPA.w / 2 - 40} y={MAPA.h / 2 + 10} textAnchor="middle" fontSize="13" letterSpacing="3" fill="rgba(255,255,255,.28)" fontWeight="700">
        GRAN CANARIA
      </text>
    </svg>
  );
}

function Estacion({ id, semana, esc }: { id: string; semana: number; esc: Escenario }) {
  const s = ESTACIONES_PANEL.find((e) => e.id === id)!;
  const d = datosEstacion(s, semana, esc);
  const ok = d.extra >= OBJETIVO;
  return (
    <div className="rounded-2xl bg-white/[0.07] px-4 py-3">
      <p className="text-[12px] uppercase tracking-[0.12em] text-white/55">Estación {s.id} · toca otra</p>
      <p className="text-[16.5px] font-semibold leading-snug">{s.nombre}</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Dato k="Activos" v={miles(d.activos)} />
        <Dato k="Visitas/sem" v={miles(d.visitasSemana)} />
        <Dato k="Extra/mes" v={`+${dec(d.extra)}`} c={ok ? Y : NARANJA} />
      </div>
    </div>
  );
}

function Dato({ k, v, c }: { k: string; v: string; c?: string }) {
  return (
    <div>
      <p className="font-display text-[26px] font-bold italic leading-none tabular-nums" style={c ? { color: c } : undefined}>
        {v}
      </p>
      <p className="mt-0.5 text-[12px] text-white/55">{k}</p>
    </div>
  );
}

function Parada({ semana, esc, ok, extra, gastado }: { semana: number; esc: Escenario; ok: boolean; extra: number; gastado: number }) {
  const fin = semana >= SEMANAS;
  const arranque = !fin && !ok && semana <= 4;
  const bien = (ok && (!fin || esc === "funciona")) || arranque;
  const tono = arranque ? AZUL : bien ? "#23955a" : "#c26a2e";
  let titulo: string;
  let texto: string;
  if (!fin) {
    titulo = ok ? `Semana ${semana}: en camino` : arranque ? `Semana ${semana}: arrancando` : `Semana ${semana}: por debajo del objetivo`;
    texto = `Regla de parada: en la semana 12 se decide. Si las visitas extra no llegan a ${dec(OBJETIVO)} al mes por joven, se ajustan las recompensas o se para. Hoy: +${dec(extra)}.`;
  } else if (bien) {
    titulo = "Semana 12 · Decisión: seguir y ampliar a Canarias";
    texto = `+${dec(extra)} visitas extra al mes por joven, por encima de ${dec(OBJETIVO)}: las recompensas se pagan solas. Siguiente paso, toda Canarias.`;
  } else {
    titulo = "Semana 12 · Decisión: ajustar las recompensas o parar";
    texto = `+${dec(extra)} visitas extra al mes por joven: no llega a ${dec(OBJETIVO)}. DISA lo sabe con datos y frente a control, por ${miles(gastado)} € en recompensas y antes de invertir en grande.`;
  }
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-3xl px-5 py-3.5 transition-colors duration-500" style={{ background: `${tono}33`, border: `2px solid ${tono}` }}>
      {arranque ? <Play className="size-8 shrink-0 text-[#8cc4f2]" /> : bien ? <CheckCircle2 className="size-8 shrink-0 text-[#4ade80]" /> : <AlertTriangle className="size-8 shrink-0" style={{ color: NARANJA }} />}
      <p className="font-display text-[28px] font-extrabold italic leading-tight">{titulo}</p>
      <p className="min-w-[300px] flex-1 text-[16px] text-white/85">{texto}</p>
    </div>
  );
}
