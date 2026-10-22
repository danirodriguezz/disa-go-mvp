"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronUp, MousePointerClick, X } from "lucide-react";
import { ACTOS, PASOS } from "@/lib/story";
import { useGo } from "@/lib/store";
import { bateria } from "@/lib/rules";

/** Navegación de la historia guiada. */
export function useHistoria() {
  const router = useRouter();

  const irA = (i: number) => {
    const s = useGo.getState();
    const actual = s.story.paso;
    // Si la persona salta un paso sin hacer la acción, la hacemos por ella
    // para que el estado de la historia sea coherente.
    if (s.story.activo && i > actual) {
      const ruta = PASOS[actual]?.ruta;
      if ((ruta === "/estacion/repostando" || ruta === "/estacion") && !s.ultimoPago) s.pagar();
      if (ruta === "/go/crew" && !s.crew.find((m) => m.yo)?.vino) s.simularServicio("cafe", "Café en la cafetería");
      if (ruta === "/estacion/pago" && s.momento === "semana-5" && bateria(s.semana) < 100) s.comprarEnTienda();
      if (ruta === "/rookie" && !s.rookie) s.activarRookie();
    }
    const paso = PASOS[i];
    if (paso.momento) useGo.getState().aplicarMomento(paso.momento);
    useGo.getState().setStory({ activo: true, paso: i });
    useGo.getState().limpiarEvento();
    router.push(paso.ruta);
  };

  return {
    empezar: () => irA(0),
    irA,
    salir: () => useGo.getState().setStory({ activo: false }),
  };
}

export default function StoryBar() {
  const { activo, paso } = useGo((s) => s.story);
  const clean = useGo((s) => s.clean);
  const setStory = useGo((s) => s.setStory);
  const path = usePathname();
  const { irA, salir } = useHistoria();
  const [plegada, setPlegada] = useState(false);

  // Si la persona avanza tocando la propia app, la historia la sigue.
  // Solo reacciona a cambios de pantalla: al pulsar "Siguiente" el paso cambia
  // antes que la ruta, y sin esto se confundiría con otro paso de la misma pantalla.
  const rutaAnterior = useRef(path);
  useEffect(() => {
    if (rutaAnterior.current === path) return;
    rutaAnterior.current = path;
    const { activo, paso } = useGo.getState().story;
    if (!activo || PASOS[paso]?.ruta === path) return;
    const j = PASOS.findIndex((p, i) => i > paso && i <= paso + 2 && p.ruta === path);
    if (j !== -1) setStory({ paso: j });
  }, [path, setStory]);

  if (!activo || clean) return null;
  const p = PASOS[paso];
  const ultimo = paso === PASOS.length - 1;
  const actoIdx = ACTOS.indexOf(p.acto);

  return (
    <section aria-label="Historia guiada" className="relative z-40 shrink-0 bg-narra px-4 pb-3 pt-3 text-white">
      <div className="flex items-center gap-2">
        <ol className="flex flex-1 gap-1" aria-label="Actos">
          {ACTOS.map((a, i) => (
            <li key={a} className="flex-1">
              <span
                className={`block h-1 rounded-full ${i < actoIdx ? "bg-go-yellow" : i === actoIdx ? "bg-go-yellow" : "bg-white/20"}`}
                style={i === actoIdx ? { opacity: 1 } : i < actoIdx ? { opacity: 0.55 } : undefined}
              />
              <span className={`mt-1 block text-[10.5px] ${i === actoIdx ? "text-go-yellow" : "text-white/50"}`}>{a}</span>
            </li>
          ))}
        </ol>
        <button
          onClick={() => setPlegada((v) => !v)}
          aria-label={plegada ? "Mostrar narración" : "Plegar narración"}
          className="grid size-8 place-items-center rounded-full text-white/70 hover:bg-white/10"
        >
          {plegada ? <ChevronDown className="size-5" /> : <ChevronUp className="size-5" />}
        </button>
        <button
          onClick={salir}
          aria-label="Salir de la historia"
          className="grid size-8 place-items-center rounded-full text-white/70 hover:bg-white/10"
        >
          <X className="size-5" />
        </button>
      </div>

      <AnimatePresence initial={false} mode="wait">
        {!plegada && (
          <motion.div
            key={paso}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <p className="mt-2 text-[13.5px] leading-snug">
              <strong className="font-display text-[17px] font-bold italic text-go-yellow">{p.cuando}. </strong>
              {p.texto}
            </p>
            {p.pista && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-white/70">
                <MousePointerClick className="size-4 text-go-yellow" />
                {p.pista}, o pulsa Siguiente.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-2.5 flex items-center gap-2">
        <button
          onClick={() => paso > 0 && irA(paso - 1)}
          disabled={paso === 0}
          aria-label="Paso anterior"
          className="grid size-9 place-items-center rounded-xl bg-white/10 disabled:opacity-30"
        >
          <ChevronLeft className="size-5" />
        </button>
        <span className="font-display text-sm italic text-white/60 tabular-nums">
          {paso + 1}/{PASOS.length}
        </span>
        <button
          onClick={() => (ultimo ? salir() : irA(paso + 1))}
          className="ml-auto rounded-xl bg-go-yellow px-4 py-2 text-[14px] font-bold text-go active:scale-[.98]"
        >
          {ultimo ? "Explorar la app" : "Siguiente momento"}
        </button>
      </div>
    </section>
  );
}
