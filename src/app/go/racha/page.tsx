"use client";

import { motion } from "motion/react";
import { Check, Lock, ShieldCheck, Zap } from "lucide-react";
import { Barra } from "@/components/ui";
import { FilaRecompensa } from "@/components/go";
import { useGo } from "@/lib/store";
import { HITOS_RACHA } from "@/lib/rules";

export default function Racha() {
  const s = useGo();
  const semanas = Math.min(s.racha, 12);
  const hitoReciente = s.recompensas.find((r) => r.tipo === "hito" && !r.canjeada);

  return (
    <div className="min-h-full bg-paper pb-8">
      <Barra titulo="Racha DISA" tono="go" atras="/go" />

      <section className="bg-go-grad px-5 pb-8 pt-4 text-center text-white">
        <motion.span
          initial={{ scale: 0.6, rotate: -12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", damping: 10 }}
          className="mx-auto grid size-24 place-items-center rounded-full bg-go-yellow text-go"
        >
          <Zap className="size-12" fill="currentColor" strokeWidth={0} />
        </motion.span>
        <p className="mt-4 font-display text-[64px] font-extrabold italic leading-none">{s.racha}</p>
        <p className="text-[15px] text-white/85">{s.racha === 1 ? "semana seguida" : "semanas seguidas"} volviendo a DISA</p>

        {/* Últimas semanas */}
        <ol className="mx-auto mt-6 flex max-w-[300px] justify-center gap-1.5" aria-label="Últimas semanas">
          {Array.from({ length: 12 }, (_, i) => (
            <li
              key={i}
              className={`h-7 flex-1 rounded-md ${i < semanas ? "bg-go-yellow" : "bg-white/12"}`}
              title={i < semanas ? "Semana con visita" : "Por venir"}
            />
          ))}
        </ol>
      </section>

      {hitoReciente && (
        <section className="mx-5 -mt-4">
          <FilaRecompensa r={hitoReciente} />
        </section>
      )}

      <section className="mx-5 mt-5 rounded-3xl bg-white p-5">
        <h2 className="text-[17px] font-bold text-ink">Hitos</h2>
        <ol className="mt-3 space-y-3">
          {HITOS_RACHA.map((h) => {
            const ok = s.racha >= h.semanas;
            return (
              <li key={h.semanas} className="flex items-center gap-3">
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-full font-display text-[18px] font-extrabold italic ${
                    ok ? "bg-go-grad text-go-yellow" : "bg-paper text-mute"
                  }`}
                >
                  {h.semanas}
                </span>
                <div className="flex-1">
                  <p className={`font-bold ${ok ? "text-ink" : "text-mute"}`}>{h.titulo}</p>
                  <p className="text-[13px] text-mute">{h.detalle}</p>
                </div>
                {ok ? (
                  <Check className="size-5 text-ok" strokeWidth={3} aria-label="Desbloqueado" />
                ) : (
                  <Lock className="size-4 text-mute" aria-label="Bloqueado" />
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mx-5 mt-4 flex gap-3 rounded-3xl bg-white p-5">
        <ShieldCheck className="size-6 shrink-0 text-disa" />
        <div>
          <p className="font-bold text-ink">Comodín del mes: {s.comodin ? "disponible" : "usado"}</p>
          <p className="mt-1 text-[14px] text-mute">
            ¿Una semana sin pasar? Se aplica solo y tu racha y la de tu Crew siguen.
          </p>
        </div>
      </section>

      <p className="mx-6 mt-4 text-[13px] leading-relaxed text-mute">
        Cuenta las semanas con al menos una visita con compra: repostaje, recarga, lavado, café o tienda. Las misiones
        digitales no cuentan: lo que importa es volver a la estación.
      </p>
    </div>
  );
}
