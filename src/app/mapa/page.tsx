"use client";

import Link from "next/link";
import { MapPin, Navigation } from "lucide-react";
import { Barra } from "@/components/ui";
import { ESTACIONES } from "@/lib/data";

export default function Mapa() {
  return (
    <div className="min-h-full bg-paper pb-8">
      <Barra titulo="Estaciones cerca de ti" />
      {/* Mapa esquemático: la costa de Las Palmas */}
      <div className="relative h-52 overflow-hidden bg-[#eef0f2]" aria-hidden>
        <div className="absolute -right-16 -top-10 h-[150%] w-1/2 rotate-[18deg] bg-[#7fd1ec]" />
        <div className="absolute left-0 right-0 top-24 h-2 -rotate-6 bg-white" />
        <div className="absolute left-24 top-0 h-full w-2 rotate-[24deg] bg-white" />
        {[
          ["left-[44%] top-[44%]", "bg-disa"],
          ["left-[18%] top-[22%]", "bg-[#d9363e]"],
          ["left-[26%] top-[70%]", "bg-[#d9363e]"],
        ].map(([pos, color]) => (
          <span key={pos} className={`absolute ${pos} grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${color} text-white shadow-md`}>
            <MapPin className="size-4" />
          </span>
        ))}
      </div>

      <ul className="space-y-2.5 px-5 pt-5">
        {ESTACIONES.map((e, i) => (
          <li key={e.nombre}>
            <Link href={i === 0 ? "/estacion" : "/mapa"} className="flex items-center gap-3 rounded-2xl bg-white p-4">
              <span className="grid size-10 place-items-center rounded-full bg-disa/10 text-disa">
                <Navigation className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block font-bold text-ink">{e.nombre}</span>
                <span className="block text-[13px] text-mute">{e.servicios.join(", ")}</span>
              </span>
              <span className={`text-[13px] font-medium ${i === 0 ? "text-ok" : "text-mute"}`}>{e.distancia}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
