"use client";

import { motion } from "motion/react";
import { Check, Share2 } from "lucide-react";
import { Barra, Boton, MarcaGo } from "@/components/ui";
import { usePersona, useGo } from "@/lib/store";
import { HITOS_RACHA } from "@/lib/rules";

export default function MiAno() {
  const s = useGo();
  const persona = usePersona();
  const completo = s.racha >= 52;

  const datos = [
    { n: s.racha, t: "semanas seguidas de racha" },
    { n: s.visitasTotales, t: "visitas a DISA" },
    { n: s.rachaCrew, t: "semanas cumpliendo con tu Crew" },
    { n: s.puntos, t: "puntos Mi Energía DISA" },
  ];

  return (
    <div className="min-h-full bg-go-grad pb-10 text-white">
      <Barra titulo="Mi año" tono="go" atras="/go" />

      <section className="px-6 pt-4">
        <MarcaGo className="text-[16px] text-go-yellow" />
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-4 font-display text-[46px] font-extrabold italic leading-[0.92]"
        >
          {completo ? (
            <>
              ¡Un año completo,
              <br />
              <span className="text-go-yellow">{persona.nombre}!</span>
            </>
          ) : (
            <>Tu año hasta ahora</>
          )}
        </motion.h1>
        {completo && <p className="mt-3 text-[15px] text-white/85">Insignia Año completo desbloqueada.</p>}
      </section>

      <dl className="mt-8 grid grid-cols-2 border-y border-white/20">
        {datos.map((d, i) => (
          <motion.div
            key={d.t}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.12 }}
            className="border-white/20 px-6 py-5 odd:border-r [&:nth-child(-n+2)]:border-b"
          >
            <dd className="font-display text-[48px] font-extrabold italic leading-none text-go-yellow tabular-nums">{d.n}</dd>
            <dt className="mt-1 text-[13.5px] text-white/85">{d.t}</dt>
          </motion.div>
        ))}
      </dl>

      <section className="px-6 pt-8">
        <h2 className="font-bold">Hitos de racha</h2>
        <ol className="mt-3 grid grid-cols-4 gap-2">
          {HITOS_RACHA.map((h) => {
            const ok = s.racha >= h.semanas;
            return (
              <li key={h.semanas} className={`rounded-2xl p-3 text-center ${ok ? "bg-go-yellow text-go" : "bg-white/12 text-white/75"}`}>
                <p className="font-display text-[26px] font-extrabold italic leading-none">{h.semanas}</p>
                <p className="mt-1 text-[11px] leading-tight">{h.titulo}</p>
                {ok && <Check className="mx-auto mt-1 size-4" strokeWidth={3} />}
              </li>
            );
          })}
        </ol>
      </section>

      <blockquote className="mx-6 mt-8 border-l-4 border-go-yellow pl-4 font-display text-[22px] font-bold italic leading-snug">
        «Voy a la DISA, que ahí tengo la racha y a mi Crew.»
      </blockquote>

      <div className="px-6 pt-8">
        <Boton
          onClick={() => {
            const datos = { title: "Mi año con DISA GO", text: `${s.racha} semanas de racha con mi Crew en DISA GO` };
            if (navigator.share) navigator.share(datos).catch(() => {});
          }}
        >
          <Share2 className="size-5" /> Compartir mi año
        </Boton>
      </div>
    </div>
  );
}
