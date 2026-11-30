"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { animate, useReducedMotion } from "motion/react";
import { Fuel, PlugZap } from "lucide-react";
import { Boton } from "@/components/ui";
import { useGo } from "@/lib/store";
import { PRECIO_LITRO, eur } from "@/lib/rules";

export default function Repostando() {
  const s = useGo();
  const router = useRouter();
  const reduce = useReducedMotion();
  const electrico = s.vehiculo?.energia === "Eléctrico";
  const total = electrico ? 9.8 : 25;
  const [importe, setImporte] = useState(reduce ? total : 0);
  const terminado = importe >= total;

  useEffect(() => {
    if (reduce) return;
    const c = animate(0, total, { duration: 3.2, ease: "easeInOut", onUpdate: setImporte });
    return () => c.stop();
  }, [reduce, total]);

  const cantidad = electrico ? (importe / total) * 28 : importe / PRECIO_LITRO[s.vehiculo?.energia ?? "Gasolina 95"];

  return (
    <div className="flex min-h-full flex-col bg-go-grad text-white">
      <div className="px-6 pt-8">
        <p className="text-[14px] text-white/80">
          {electrico ? "DISA Chil · Cargador 2" : `DISA Alcaravaneras · Surtidor ${s.surtidor}`}
        </p>
        <p className="mt-1 flex items-center gap-2 text-[18px] font-bold">
          {electrico ? <PlugZap className="size-5 text-go-yellow" /> : <Fuel className="size-5 text-go-yellow" />}
          {terminado ? (electrico ? "Carga lista" : "Depósito lleno") : electrico ? "Cargando…" : "Repostando…"}
        </p>
      </div>

      {/* El totem de precios del surtidor */}
      <div className="mx-6 mt-8 rounded-3xl border border-white/10 bg-black/25 p-6" aria-live="polite">
        <p className="text-[13px] text-white/75">Importe</p>
        <p className="font-display text-[68px] font-extrabold italic leading-none tabular-nums text-go-yellow">
          {eur(importe)}
        </p>
        <div className="mt-5 flex justify-between border-t border-white/10 pt-4 text-[15px]">
          <span className="text-white/80">{electrico ? "Energía" : "Litros"}</span>
          <span className="font-display text-[24px] font-bold italic tabular-nums">
            {cantidad.toLocaleString("es-ES", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}{" "}
            {electrico ? "kWh" : "L"}
          </span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-go-yellow" style={{ width: `${(importe / total) * 100}%` }} />
        </div>
      </div>

      <p className="mx-6 mt-6 text-[14px] leading-relaxed text-white/80">
        {electrico
          ? "Cuando termines, desconecta el cable y vete. El pago se hace solo desde la app."
          : "Cuando termines, cuelga la manguera y vete. El pago se hace solo desde la app."}
      </p>

      <div className="mt-auto px-6 pb-8 pt-6">
        <Boton
          disabled={!terminado}
          onClick={() => {
            s.pagar();
            router.push("/estacion/pago");
          }}
        >
          {electrico ? "Desconectar y pagar" : "Colgar la manguera"}
        </Boton>
      </div>
    </div>
  );
}
