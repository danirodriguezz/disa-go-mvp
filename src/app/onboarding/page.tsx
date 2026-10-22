"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Car, Check, CreditCard, ScanLine, Users } from "lucide-react";
import { Boton, Inicial, MarcaGo } from "@/components/ui";
import { useGo } from "@/lib/store";
import { PERSONAS, type Vehiculo } from "@/lib/data";

const PASOS = [
  { titulo: "Tu coche", icono: Car },
  { titulo: "Tu tarjeta", icono: CreditCard },
  { titulo: "Tu Crew", icono: Users },
];

export default function Onboarding() {
  const [paso, setPaso] = useState(0);
  const [veh, setVeh] = useState<Vehiculo>(PERSONAS.lucia.vehiculo!);
  const [matricula, setMatricula] = useState(true);
  const crew = useGo((s) => s.crew);
  const completar = useGo((s) => s.completarOnboarding);
  const setPriv = useGo((s) => s.setPrivacidad);
  const router = useRouter();

  const seguir = () => {
    if (paso < 2) return setPaso(paso + 1);
    completar(veh);
    setPriv("matricula", matricula);
    router.push("/inicio");
  };

  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="bg-go-grad px-6 pb-5 pt-5 text-white">
        <MarcaGo className="text-[18px] text-go-yellow" />
        <p className="mt-4 text-[13px] text-white/85">Paso {paso + 1} de 3</p>
        <div className="mt-2 flex gap-1.5" aria-hidden>
          {PASOS.map((p, i) => (
            <span key={p.titulo} className={`h-1.5 flex-1 rounded-full ${i <= paso ? "bg-go-yellow" : "bg-white/20"}`} />
          ))}
        </div>
        <h1 className="mt-4 font-display text-[32px] font-extrabold italic leading-none">{PASOS[paso].titulo}</h1>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={paso}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22 }}
          className="flex-1 px-6 py-6"
        >
          {paso === 0 && (
            <div className="space-y-4">
              <label className="block">
                <span className="text-[13px] font-medium text-mute">Matrícula</span>
                <input
                  value={veh.matricula}
                  onChange={(e) => setVeh({ ...veh, matricula: e.target.value.toUpperCase() })}
                  className="mt-1 w-full rounded-xl border-2 border-line px-4 py-3 font-display text-[24px] font-bold tracking-[0.12em] text-ink focus:border-disa focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[13px] font-medium text-mute">¿Cómo lo llamas?</span>
                <input
                  value={veh.alias}
                  onChange={(e) => setVeh({ ...veh, alias: e.target.value })}
                  className="mt-1 w-full rounded-xl border-2 border-line px-4 py-3 text-[16px] focus:border-disa focus:outline-none"
                />
              </label>
              <fieldset>
                <legend className="text-[13px] font-medium text-mute">Energía</legend>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {(["Gasolina 95", "Diésel", "Eléctrico"] as const).map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setVeh({ ...veh, energia: e })}
                      aria-pressed={veh.energia === e}
                      className={`rounded-xl border-2 py-2.5 text-[14px] font-medium ${
                        veh.energia === e ? "border-disa bg-disa/5 text-disa" : "border-line text-mute"
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button
                type="button"
                onClick={() => setMatricula((v) => !v)}
                aria-pressed={matricula}
                className="flex w-full items-start gap-3 rounded-2xl bg-paper p-4 text-left"
              >
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md ${matricula ? "bg-disa text-white" : "border-2 border-line bg-white"}`}>
                  {matricula && <Check className="size-4" strokeWidth={3} />}
                </span>
                <span>
                  <span className="flex items-center gap-1.5 font-bold text-ink">
                    <ScanLine className="size-4 text-disa" /> Reconocer mi coche al llegar
                  </span>
                  <span className="mt-0.5 block text-[13px] text-mute">
                    En estaciones piloto leemos tu matrícula para proponerte el surtidor. Es voluntario y lo puedes
                    desactivar cuando quieras.
                  </span>
                </span>
              </button>
            </div>
          )}

          {paso === 1 && (
            <div>
              <div className="relative aspect-[1.6] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-disa to-go p-5 text-white shadow-lg">
                <p className="font-display text-lg font-bold italic">Lucía M.</p>
                <p className="absolute bottom-5 left-5 font-mono text-[17px] tracking-[0.15em]">•••• •••• •••• 4821</p>
                <span className="absolute right-5 top-5 h-8 w-11 rounded-md bg-sun/90" />
              </div>
              <p className="mt-4 text-[14px] leading-relaxed text-mute">
                Es la tarjeta con la que ya pagas en el Pago móvil de Mi Energía DISA. Con ella podrás repostar e irte sin
                pasar por caja.
              </p>
            </div>
          )}

          {paso === 2 && (
            <div>
              <p className="text-[15px] text-mute">Entras en la Crew de Marta. Os falta solo tu primera visita.</p>
              <ul className="mt-4 space-y-2">
                {crew.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 rounded-2xl border border-line p-3">
                    <Inicial nombre={m.nombre} color={m.color} />
                    <span className="flex-1 font-medium">{m.yo ? "Tú" : m.nombre}</span>
                    {m.vino ? (
                      <span className="text-[13px] text-ok">Ya ha pasado esta semana</span>
                    ) : (
                      <span className="text-[13px] text-mute">Te esperan</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="px-6 pb-8">
        <Boton tono="go" onClick={seguir}>
          {paso < 2 ? "Continuar" : "Unirme a la Crew"}
        </Boton>
      </div>
    </div>
  );
}
