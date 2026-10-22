"use client";

import { motion, useReducedMotion } from "motion/react";
import { Zap } from "lucide-react";
import { bateria, pct, segmentos, type Semana } from "@/lib/rules";

/**
 * La batería semanal: el elemento firma de DISA GO.
 * Cada servicio pinta su trozo, así se ve qué la ha llenado.
 */
export default function Bateria({
  semana,
  size = "lg",
  desde,
}: {
  semana: Semana;
  size?: "lg" | "md" | "sm";
  /** Valor previo para animar desde ahí (si no, anima desde 0). */
  desde?: number;
}) {
  const reduce = useReducedMotion();
  const valor = bateria(semana);
  // Cada trozo sabe dónde empieza, para escalonar la animación de llenado.
  const segs = segmentos(semana).map((seg, i, arr) => ({
    ...seg,
    inicio: arr.slice(0, i).reduce((a, x) => a + x.valor, 0),
  }));
  const llena = valor >= 100;
  const alto = size === "lg" ? "h-[74px]" : size === "md" ? "h-12" : "h-7";
  const radio = size === "sm" ? "rounded-lg" : "rounded-[18px]";

  return (
    <div className="flex items-center gap-1" role="img" aria-label={`Batería semanal al ${pct(valor)} %`}>
      <div className={`relative flex-1 ${alto} ${radio} border-[3px] border-white/85 p-[4px]`}>
        <div className={`relative flex h-full w-full overflow-hidden ${size === "sm" ? "rounded-[5px]" : "rounded-xl"} bg-white/12`}>
          {segs.map((s) => {
            const inicio = s.inicio;
            const yaEstaba = desde !== undefined && inicio + s.valor <= desde + 0.01;
            return (
              <motion.div
                key={s.key}
                className="h-full border-r-2 border-go last:border-r-0"
                style={{
                  background:
                    s.key === "bonus"
                      ? "repeating-linear-gradient(135deg,#fff 0 6px,#fdc528 6px 12px)"
                      : s.color,
                }}
                initial={reduce || yaEstaba ? false : { width: 0 }}
                animate={{ width: `${s.valor}%` }}
                transition={{ duration: 0.7, delay: yaEstaba ? 0 : 0.15 + (inicio / 100) * 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                title={`${s.label} ${pct(s.valor)} %`}
              />
            );
          })}
          {llena && size !== "sm" && (
            <motion.div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,.6)_50%,transparent_70%)]"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.4, repeat: reduce ? 0 : Infinity, repeatDelay: 1.6 }}
            />
          )}
          {size !== "sm" && (
            <span className="absolute inset-0 grid place-items-center">
              <Zap
                className={`${size === "lg" ? "size-7" : "size-5"} ${valor > 55 ? "text-go" : "text-white/85"}`}
                fill="currentColor"
                strokeWidth={0}
              />
            </span>
          )}
        </div>
      </div>
      <div className={`${size === "sm" ? "h-3 w-1" : "h-7 w-2"} rounded-r-md bg-white/85`} />
    </div>
  );
}

export function NumeroBateria({ valor, className = "" }: { valor: number; className?: string }) {
  return (
    <span className={`font-display font-extrabold italic leading-none tabular-nums ${className}`}>
      {pct(valor)}
      <span className="ml-0.5 text-[0.55em]">%</span>
    </span>
  );
}
