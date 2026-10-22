"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Car, Check, Coffee, Droplets, Fuel, GraduationCap, Users } from "lucide-react";
import { Barra, Boton, BotonLink } from "@/components/ui";
import { usePersona, useGo } from "@/lib/store";

export default function Rookie() {
  const activo = useGo((s) => s.rookie);
  const racha = useGo((s) => s.racha);
  const crewNombre = useGo((s) => s.crewNombre);
  const activar = useGo((s) => s.activarRookie);
  const persona = usePersona();
  const reduce = useReducedMotion();
  const [fase, setFase] = useState<"escanear" | "pack">(activo ? "pack" : "escanear");

  return (
    <div className="flex min-h-full flex-col bg-white">
      <Barra titulo="DISA Rookie" tono="go" atras="/inicio" />

      <AnimatePresence mode="wait">
        {fase === "escanear" ? (
          <motion.div key="scan" exit={{ opacity: 0 }} className="flex flex-1 flex-col bg-go-grad px-6 pb-8 text-white">
            <p className="mt-4 text-[15px] text-white/85">
              ¿Acabas de aprobar? Escanea el QR de tu autoescuela para activar tu pack de bienvenida.
            </p>
            <button
              onClick={() => setFase("pack")}
              aria-label="Escanear el QR de la autoescuela"
              className="relative mx-auto mt-8 grid aspect-square w-full max-w-[280px] place-items-center overflow-hidden rounded-3xl bg-black/40"
            >
              {/* QR de ejemplo de una autoescuela */}
              <div className="grid size-36 grid-cols-7 gap-1 rounded-xl bg-white p-3" aria-hidden>
                {Array.from({ length: 49 }, (_, i) => (
                  <span key={i} className={`${[0, 1, 2, 4, 6, 7, 9, 13, 14, 15, 16, 20, 22, 24, 28, 31, 33, 35, 36, 37, 39, 42, 44, 45, 48].includes(i) ? "bg-go-grad" : ""}`} />
                ))}
              </div>
              {["left-4 top-4 border-l-4 border-t-4", "right-4 top-4 border-r-4 border-t-4", "left-4 bottom-4 border-b-4 border-l-4", "right-4 bottom-4 border-b-4 border-r-4"].map((c) => (
                <span key={c} className={`absolute size-10 rounded-sm border-go-yellow ${c}`} />
              ))}
              {!reduce && (
                <motion.span
                  className="absolute inset-x-6 h-0.5 bg-go-yellow shadow-[0_0_14px_#fdc528]"
                  animate={{ top: ["15%", "85%", "15%"] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
            </button>
            <p className="mt-4 text-center text-[13px] text-white/80">Autoescuela de Las Palmas · código de alianza</p>
            <div className="mt-auto pt-6">
              <Boton onClick={() => setFase("pack")}>Escanear</Boton>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="pack"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-1 flex-col px-6 pb-8 pt-6"
          >
            <span className="grid size-16 place-items-center rounded-full bg-go-yellow text-go">
              <GraduationCap className="size-8" />
            </span>
            <h1 className="mt-4 font-display text-[40px] font-extrabold italic leading-none text-go">
              ¡Enhorabuena, {persona.nombre}!
            </h1>
            <p className="mt-2 text-[15px] text-mute">DISA Rookie te acompaña tus primeras 52 semanas al volante.</p>

            <div className="mt-6 rounded-3xl bg-sun-soft p-5">
              <h2 className="font-bold text-ink">Tu pack Rookie</h2>
              <ul className="mt-3 space-y-2.5 text-[15px] text-ink">
                <li className="flex items-center gap-3">
                  <Coffee className="size-5 text-disa" /> Café gratis
                </li>
                <li className="flex items-center gap-3">
                  <Droplets className="size-5 text-disa" /> Un lavado
                </li>
                <li className="flex items-center gap-3">
                  <Fuel className="size-5 text-disa" /> Descuento en tu primer repostaje
                </li>
              </ul>
            </div>

            <div className="mt-3 flex gap-3 rounded-3xl border border-line p-5">
              <Car className="size-6 shrink-0 text-disa" />
              <div>
                <p className="font-bold text-ink">Misión: tu primer repostaje</p>
                <p className="text-[14px] text-mute">Con ayuda del personal de la estación, sin agobios.</p>
              </div>
            </div>

            <div className="mt-3 flex gap-3 rounded-3xl border border-line p-5">
              <Users className="size-6 shrink-0 text-disa" />
              <div>
                <p className="font-bold text-ink">Tu racha y tu Crew siguen contigo</p>
                <p className="text-[14px] text-mute">
                  Racha de {racha} semanas en la {crewNombre}, a base de cafés.
                </p>
              </div>
            </div>

            <div className="mt-auto pt-6">
              {activo ? (
                <>
                  <p className="mb-3 flex items-center justify-center gap-2 font-bold text-ok">
                    <Check className="size-5" strokeWidth={3} /> Rookie activado
                  </p>
                  <BotonLink href="/go/recompensas" tono="go">
                    Ver mi pack
                  </BotonLink>
                </>
              ) : (
                <Boton tono="go" onClick={activar}>
                  Activar Rookie
                </Boton>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
