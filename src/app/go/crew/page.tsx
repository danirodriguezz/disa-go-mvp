"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronRight, Coffee, EyeOff, Sparkles, Ticket, UserPlus, Zap } from "lucide-react";
import { Barra, Boton, Inicial } from "@/components/ui";
import { recompensaCrew, useGo } from "@/lib/store";
import { bateria } from "@/lib/rules";
import { RECOMPENSA_CREW_TOPE, type Miembro } from "@/lib/data";

export default function Crew() {
  const s = useGo();
  const vinieron = s.crew.filter((m) => m.vino).length;
  const cumplida = vinieron === s.crew.length;
  const yo = s.crew.find((m) => m.yo)!;
  const huecos = 5 - s.crew.length;
  const historiaTope = s.story.activo && s.momento === "semana-5";

  // En la historia de la semana 5 lo importante es la meta 2: bajamos hasta ella.
  // (Con retraso, porque el Shell sube el scroll arriba al cambiar de pantalla.)
  useEffect(() => {
    if (!historiaTope) return;
    const t = setTimeout(() => document.getElementById("crew-a-tope")?.scrollIntoView({ behavior: "smooth", block: "start" }), 450);
    return () => clearTimeout(t);
  }, [historiaTope]);

  return (
    <div className="min-h-full bg-paper pb-8">
      <Barra titulo={s.crewNombre} tono="go" atras="/go" />

      <section className="bg-go px-5 pb-7 pt-2 text-white">
        <p className="text-[14px] text-white/70">Esta semana</p>
        <p className="font-display text-[64px] font-extrabold italic leading-none">
          <span className="text-go-yellow">{vinieron}</span> de {s.crew.length}
        </p>

        <ul className="mt-5 space-y-2">
          {s.crew.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-white/6 p-3">
              <span className="relative">
                <Inicial nombre={m.nombre} color={m.color} size={42} />
                <AnimatePresence>
                  {m.vino && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-ok ring-2 ring-go"
                    >
                      <Check className="size-3" strokeWidth={4} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{m.yo ? `${m.nombre} (tú)` : m.nombre}</p>
                <p className="text-[12.5px] text-white/60">
                  {m.vino ? "Ha pasado esta semana" : "Aún no ha pasado"} · racha de {m.racha}
                </p>
              </div>
              <div className="w-16" aria-label={`Batería ${m.yo ? Math.round(bateria(s.semana)) : m.bateria} %`}>
                <div className="h-2 overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    className="h-full rounded-full bg-go-yellow"
                    initial={false}
                    animate={{ width: `${m.yo ? bateria(s.semana) : m.bateria}%` }}
                  />
                </div>
                <p className="mt-1 text-right font-display text-[14px] font-bold italic text-white/80">
                  {m.yo ? Math.round(bateria(s.semana)) : m.bateria} %
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-5 -mt-4 rounded-3xl bg-white p-5 shadow-[0_12px_30px_-18px_rgba(10,37,67,.5)]">
        <p className="text-[13px] font-bold text-olive">Meta 1 · Todos pasáis</p>
        <p className="mt-1 text-[16px] font-bold text-ink">Que todos paséis al menos una vez</p>
        <div
          className={`mt-4 flex items-center gap-3 rounded-2xl p-4 ${cumplida ? "bg-ok text-white" : "bg-sun-soft text-ink"}`}
        >
          <Sparkles className="size-6 shrink-0" />
          <div>
            <p className="font-bold">{cumplida ? "Meta cumplida" : "Recompensa de la Crew"}</p>
            <p className="text-[14px]">{recompensaCrew(s.semanaNum)}</p>
          </div>
        </div>
        <p className="mt-3 text-[13px] text-mute">
          Se anuncia el lunes, es igual para todos y se suma a tu recompensa individual. Racha de Crew:{" "}
          <strong className="text-ink">{s.rachaCrew} semanas</strong>.
        </p>

        {!yo.vino && (
          <div className="mt-4">
            <p className="text-[14px] text-ink">
              Solo faltas tú. Un café de 1,50 € cuenta igual que un depósito lleno.
            </p>
            <Boton tono="go" className="mt-3" onClick={() => s.simularServicio("cafe", "Café en la cafetería")}>
              <Coffee className="size-5" /> Pasar por la cafetería
            </Boton>
          </div>
        )}
        {cumplida && s.momento === "semana-2" && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-center font-display text-[20px] font-bold italic text-go"
          >
            «Solo faltaba yo para el lavado de todos.»
          </motion.p>
        )}
      </section>

      <CrewATope crew={s.crew} miBateria={bateria(s.semana)} />

      <section className="mx-5 mt-4 flex gap-3 rounded-2xl bg-white p-4 text-[13.5px] text-mute">
        <EyeOff className="mt-0.5 size-5 shrink-0 text-disa" />
        <p>
          Tus amigos ven si has venido, tu batería y tu racha. Nunca euros, litros, compras, estación ni hora. Sin
          rankings ni perdedores.
        </p>
      </section>

      <div className="mx-5 mt-4 space-y-3">
        <Link href="/go/crew/como-funciona" className="flex items-center gap-3 rounded-2xl bg-white p-4 font-bold text-disa">
          <span className="flex-1">Cómo funciona tu Crew</span>
          <ChevronRight className="size-5" />
        </Link>
        {huecos > 0 && (
          <button
            onClick={() => {
              const datos = { title: "DISA GO", text: "Únete a mi Crew en DISA GO", url: location.origin + "/invite/marta" };
              if (navigator.share) navigator.share(datos).catch(() => {});
              else navigator.clipboard?.writeText(datos.url).catch(() => {});
            }}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-disa/40 p-4 text-left font-bold text-disa"
          >
            <UserPlus className="size-5" />
            <span className="flex-1">Invitar a alguien</span>
            <span className="text-[13px] font-normal text-mute">
              {huecos} {huecos === 1 ? "hueco" : "huecos"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Meta 2: la batería de la Crew. Una celda por persona; cuando todas están
 * llenas, la Crew entera gana la recompensa grande (un plan con un partner).
 */
function CrewATope({ crew, miBateria }: { crew: Miembro[]; miBateria: number }) {
  const niveles = crew.map((m) => ({ ...m, nivel: Math.round(m.yo ? miBateria : m.bateria) }));
  const faltan = niveles.filter((m) => m.nivel < 100);
  const aTope = faltan.length === 0;

  return (
    <section id="crew-a-tope" className="mx-5 mt-4 scroll-mt-[68px] rounded-3xl bg-go p-5 text-white">
      <p className="text-[13px] font-bold text-go-yellow">Meta 2 · Crew a tope</p>
      <p className="mt-1 text-[16px] font-bold">Que todos llenéis la batería esta semana</p>

      {/* Batería de la Crew: una celda por persona */}
      <div className="mt-4 flex items-center gap-1" role="img" aria-label={`Batería de la Crew: ${crew.length - faltan.length} de ${crew.length} llenas`}>
        <div className={`flex h-28 flex-1 gap-1.5 rounded-[18px] border-[3px] p-1.5 ${aTope ? "border-go-yellow" : "border-white/85"}`}>
          {niveles.map((m) => (
            <div key={m.id} className="relative flex-1 overflow-hidden rounded-xl bg-white/10">
              <motion.div
                className="absolute inset-x-0 bottom-0 bg-go-yellow"
                initial={false}
                animate={{ height: `${m.nivel}%` }}
                transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
              />
              <div className="relative flex h-full flex-col items-center justify-end pb-1.5">
                <span className={`font-display text-[17px] font-bold italic leading-none ${m.nivel > 25 ? "text-go" : "text-white"}`}>
                  {m.nivel}%
                </span>
                <span className={`text-[11.5px] font-medium ${m.nivel > 12 ? "text-go" : "text-white/80"}`}>
                  {m.yo ? "Tú" : m.nombre}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className={`h-9 w-2 rounded-r-md ${aTope ? "bg-go-yellow" : "bg-white/85"}`} />
      </div>

      <div
        className={`mt-4 flex items-center gap-3 rounded-2xl p-4 ${aTope ? "bg-go-yellow text-go" : "bg-white/8"}`}
      >
        <Ticket className="size-6 shrink-0" />
        <div>
          <p className="font-bold">{aTope ? "¡Crew a tope! Desbloqueado" : "Recompensa grande de la Crew"}</p>
          <p className="text-[14px]">{RECOMPENSA_CREW_TOPE.titulo}</p>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[13px] text-white/70">
        <Zap className="mt-0.5 size-3.5 shrink-0 text-go-yellow" fill="currentColor" strokeWidth={0} />
        {aTope
          ? "Plan con un partner local para toda la Crew. Se suma a la meta 1 y a vuestras recompensas individuales."
          : `Falta${faltan.length > 1 ? "n" : ""}: ${faltan.map((m) => `${m.yo ? "tú" : m.nombre} (${m.nivel} %)`).join(", ")}. Es un reto extra: la meta 1 sigue valiendo aunque no lleguéis.`}
      </p>
    </section>
  );
}
