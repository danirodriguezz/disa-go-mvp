"use client";

import { useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { Barra } from "@/components/ui";
import { useGo, type Privacidad } from "@/lib/store";

const OPCIONES: { k: keyof Privacidad; titulo: string; texto: string }[] = [
  {
    k: "matricula",
    titulo: "Reconocer mi coche por la matrícula",
    texto: "Solo en estaciones piloto y solo para tu vehículo adherido. Si lo apagas, eliges el surtidor a mano.",
  },
  {
    k: "ubicacion",
    titulo: "Detectar la estación al llegar",
    texto: "Usamos tu ubicación solo con la app abierta para proponerte el surtidor.",
  },
  {
    k: "crewVeBateria",
    titulo: "Mi Crew ve mi batería y mi racha",
    texto: "Si lo apagas, solo ven si has venido esta semana.",
  },
  {
    k: "ofertasPersonalizadas",
    titulo: "Recompensas y misiones para mí",
    texto: "Las elegimos según tus visitas. Si lo apagas, verás las mismas que todo el mundo.",
  },
];

export default function PrivacidadPage() {
  const priv = useGo((s) => s.privacidad);
  const setPriv = useGo((s) => s.setPrivacidad);
  const borrar = useGo((s) => s.borrarMatricula);
  const [borrado, setBorrado] = useState(false);

  return (
    <div className="min-h-full bg-paper pb-10">
      <Barra titulo="Privacidad y datos" atras={true} />

      <div className="flex gap-3 bg-white px-5 py-5">
        <ShieldCheck className="size-7 shrink-0 text-disa" />
        <p className="text-[14.5px] leading-relaxed text-ink">
          Todo es voluntario y lo puedes cambiar cuando quieras. A cambio, pagas sin pasar por caja y tienes recompensas
          cada semana.
        </p>
      </div>

      <ul className="mt-3 divide-y divide-line bg-white">
        {OPCIONES.map((o) => (
          <li key={o.k} className="flex items-start gap-4 px-5 py-4">
            <div className="flex-1">
              <p className="font-medium text-ink">{o.titulo}</p>
              <p className="mt-0.5 text-[13px] text-mute">{o.texto}</p>
            </div>
            <button
              role="switch"
              aria-checked={priv[o.k]}
              aria-label={o.titulo}
              onClick={() => setPriv(o.k, !priv[o.k])}
              className={`relative mt-1 h-7 w-12 shrink-0 rounded-full transition ${priv[o.k] ? "bg-disa" : "bg-line"}`}
            >
              <span
                className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${priv[o.k] ? "left-6" : "left-1"}`}
              />
            </button>
          </li>
        ))}
      </ul>

      <section className="mx-5 mt-5 rounded-2xl bg-white p-5 text-[13.5px] leading-relaxed text-mute">
        <h2 className="text-[15px] font-bold text-ink">Qué hacemos con tus datos</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Solo leemos matrículas de vehículos adheridos. Nunca perfilamos al resto.</li>
          <li>Para analizar la red usamos datos seudonimizados y agregados.</li>
          <li>Cada dato tiene una finalidad declarada y se guarda solo el tiempo necesario.</li>
        </ul>
      </section>

      <button
        onClick={() => {
          borrar();
          setBorrado(true);
        }}
        className="mx-5 mt-5 flex w-[calc(100%-2.5rem)] items-center justify-center gap-2 rounded-2xl border-2 border-[#c43d3d]/30 bg-white py-3.5 font-bold text-[#c43d3d]"
      >
        <Trash2 className="size-5" /> {borrado ? "Datos de matrícula borrados" : "Borrar mis datos de matrícula"}
      </button>
    </div>
  );
}
