"use client";

import { BellRing } from "lucide-react";
import { CabeceraHola } from "@/components/ui";
import { useGo } from "@/lib/store";
import { MISIONES } from "@/lib/data";

export default function Ofertas() {
  const puntos = useGo((s) => s.puntos);
  const persona = useGo((s) => s.persona);
  const mision = MISIONES[persona][0];

  return (
    <div className="bg-white pb-8">
      <div className="[&>header]:pb-6">
        <CabeceraHola />
      </div>
      <h1 className="px-5 pt-5 text-[32px] font-medium leading-tight text-olive">Ofertas y descuentos</h1>

      {/* DISA confirmó que los puntos no caducan, pero se recuerda canjearlos */}
      {puntos > 0 && (
        <div className="mx-5 mt-4 flex items-center gap-3 rounded-2xl bg-sky/50 p-4">
          <BellRing className="size-6 shrink-0 text-disa" />
          <p className="text-[14px] text-disa-ink">
            Tienes <strong>{puntos} puntos</strong> sin canjear. No caducan: úsalos cuando quieras en el Catálogo.
          </p>
        </div>
      )}

      <div className="mt-4 space-y-3 px-5">
        <article className="overflow-hidden rounded-2xl border-2 border-go">
          <p className="bg-go-grad px-4 py-1.5 text-[12.5px] font-bold text-go-yellow">Elegida para ti · DISA GO</p>
          <div className="p-4">
            <p className="text-[18px] font-bold text-go">{mision.titulo}</p>
            <p className="mt-1 text-[14px] text-mute">{mision.detalle}. Suma batería esta semana.</p>
          </div>
        </article>

        <article className="flex overflow-hidden rounded-2xl bg-sun">
          <div className="grid w-28 shrink-0 place-items-center bg-[#e8b923] p-3 text-center font-display text-[18px] font-bold italic leading-tight text-disa-ink">
            Descuento Express
          </div>
          <div className="p-4">
            <p className="text-[17px] font-black leading-tight text-disa">Martes y jueves, Descuento Express</p>
            <p className="mt-1 text-[14px] text-disa">Ven a repostar la mejor calidad al mejor precio.</p>
            <p className="mt-2 text-right text-[13px] text-olive">Expira hoy</p>
          </div>
        </article>

        <article className="flex overflow-hidden rounded-2xl bg-sun">
          <div className="grid w-28 shrink-0 place-items-center bg-[#f3dc8a] p-3 text-center">
            <span className="font-display text-[40px] font-bold leading-none text-olive">3€</span>
          </div>
          <div className="p-4">
            <p className="text-[17px] font-black leading-tight text-disa">Cupón de 3 € de descuento en carburante</p>
            <p className="mt-1 text-[14px] text-disa">Válido en nuestras estaciones de servicio.</p>
            <p className="mt-2 text-right text-[13px] text-olive">Expira en 12 días</p>
          </div>
        </article>
      </div>
    </div>
  );
}
