"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Gift, Ticket, Zap } from "lucide-react";
import { useGo } from "@/lib/store";
import { BONUS_CESTA, SERVICIOS, pct } from "@/lib/rules";

/** Aviso que aparece tras cada visita: qué ha sumado y qué no. */
export default function AvisoBateria() {
  const evento = useGo((s) => s.evento);
  const limpiar = useGo((s) => s.limpiarEvento);
  const path = usePathname();
  // El pago y la Crew ya enseñan su propio resultado.
  const oculto = path === "/estacion/pago" || path === "/go/crew";

  useEffect(() => {
    if (!evento || evento.resultado.llenaAhora) return;
    const t = setTimeout(limpiar, 3800);
    return () => clearTimeout(t);
  }, [evento, limpiar]);

  const r = evento?.resultado;
  return (
    <AnimatePresence>
      {evento && r && !oculto && (
        <motion.div
          key={evento.id}
          role="status"
          className="absolute inset-x-3 bottom-[80px] z-50 rounded-2xl bg-go-grad p-4 text-white shadow-2xl ring-1 ring-white/20"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", damping: 22, stiffness: 260 }}
        >
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-go-yellow text-go">
              <Zap className="size-5" fill="currentColor" strokeWidth={0} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{evento.titulo}</p>
              <p className="text-[13px] text-white/85">
                {r.sumados.length > 0
                  ? r.sumados.map((k) => `${SERVICIOS[k].label} +${pct(SERVICIOS[k].valor)} %`).join(" · ")
                  : "Ya sumó esta semana. Sigue contando para tu racha y tu Crew."}
                {r.bonus && ` · Combo cesta +${BONUS_CESTA} %`}
              </p>
            </div>
            <span className="font-display text-[30px] font-extrabold italic tabular-nums text-go-yellow">
              {pct(r.despues)}%
            </span>
          </div>
          {evento.crewTope && (
            <Link
              href="/go/crew"
              onClick={limpiar}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 font-bold text-go-yellow"
            >
              <Ticket className="size-4" /> ¡Crew a tope! Plan para toda la Crew
            </Link>
          )}
          {r.llenaAhora && (
            <Link
              href="/go/recompensas"
              onClick={limpiar}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-go-yellow py-2.5 font-bold text-go"
            >
              <Gift className="size-4" /> Batería llena: elige tu recompensa
            </Link>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
