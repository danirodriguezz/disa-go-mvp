"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Clapperboard, RotateCcw, X } from "lucide-react";
import { useGo, type MomentoId } from "@/lib/store";
import { useHistoria } from "./StoryBar";

const MOMENTOS: { id: MomentoId; label: string; ruta: string }[] = [
  { id: "inicio", label: "Antes de DISA GO", ruta: "/whatsapp" },
  { id: "dia-0", label: "Día 0 · Recién llegada", ruta: "/inicio" },
  { id: "dia-2", label: "Día 2 · En la estación", ruta: "/estacion" },
  { id: "semana-2", label: "Semana 2 · Solo falta ella", ruta: "/go/crew" },
  { id: "semana-4", label: "Semana 4 · Racha de 4", ruta: "/go/racha" },
  { id: "semana-5", label: "Semana 5 · Combo y batería llena", ruta: "/estacion/pago" },
  { id: "ano-1", label: "Año 1 · Mi año", ruta: "/go/mi-ano" },
];

const PERSONAS: { id: MomentoId; label: string; ruta: string }[] = [
  { id: "dia-0", label: "Lucía, 21 · gasolina", ruta: "/inicio" },
  { id: "alex", label: "Álex, 22 · eléctrico", ruta: "/inicio" },
  { id: "nayra", label: "Nayra, 17 · sin carné", ruta: "/rookie" },
];

/** Panel para saltar en el tiempo y cambiar de persona. Se oculta con ?clean=1. */
export default function DemoPanel({ conNav }: { conNav: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const clean = useGo((s) => s.clean);
  const storyActiva = useGo((s) => s.story.activo);
  const aplicar = useGo((s) => s.aplicarMomento);
  const router = useRouter();
  const { empezar, salir } = useHistoria();

  if (clean || storyActiva) return null;

  const ir = (id: MomentoId, ruta: string) => {
    salir();
    aplicar(id);
    setAbierto(false);
    router.push(ruta);
  };

  return (
    <>
      <button
        onClick={() => setAbierto(true)}
        aria-label="Abrir panel de demo"
        className={`absolute z-40 grid size-10 place-items-center rounded-full bg-narra/90 text-go-yellow shadow-lg backdrop-blur ${conNav ? "bottom-[84px] left-3" : "right-3 top-2"}`}
      >
        <Clapperboard className="size-5" />
      </button>

      <AnimatePresence>
        {abierto && (
          <motion.div
            className="absolute inset-0 z-[60] flex items-end bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAbierto(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Panel de demo"
              className="max-h-[85%] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-7"
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-disa-ink">Panel de demo</h2>
                <button onClick={() => setAbierto(false)} aria-label="Cerrar" className="grid size-9 place-items-center rounded-full bg-paper">
                  <X className="size-5" />
                </button>
              </div>

              <button
                onClick={() => {
                  setAbierto(false);
                  empezar();
                }}
                className="mt-4 w-full rounded-2xl bg-narra p-4 text-left text-white"
              >
                <span className="block font-bold">Vivir el año de Lucía</span>
                <span className="text-sm text-white/70">Recorrido guiado de 2 minutos</span>
              </button>

              <h3 className="mt-5 text-sm font-bold text-mute">Saltar a un momento</h3>
              <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
                {MOMENTOS.map((m) => (
                  <li key={m.id}>
                    <button onClick={() => ir(m.id, m.ruta)} className="w-full px-4 py-3 text-left text-[15px] hover:bg-paper">
                      {m.label}
                    </button>
                  </li>
                ))}
              </ul>

              <h3 className="mt-5 text-sm font-bold text-mute">Cambiar de persona</h3>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => ir(p.id, p.ruta)}
                    className="rounded-xl border border-line px-2 py-3 text-[13px] font-medium hover:bg-paper"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => ir("inicio", "/")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-medium text-mute hover:bg-paper"
              >
                <RotateCcw className="size-4" /> Reiniciar la demo
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
