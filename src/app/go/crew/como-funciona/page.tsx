"use client";

import { Check, X } from "lucide-react";
import { Barra } from "@/components/ui";

const PASOS = [
  {
    titulo: "Formad vuestra Crew",
    texto: "De 2 a 5 amigos. Entráis por invitación y cada persona está en una sola Crew.",
  },
  {
    titulo: "Pasad todos una vez esa semana",
    texto: "Repostar, recargar, un lavado, un café o algo de la tienda. Cualquier visita con compra cuenta igual.",
  },
  {
    titulo: "Ganad juntos",
    texto: "El lunes se anuncia la recompensa de Crew. Si lo conseguís, es la misma para todos y se suma a la vuestra.",
  },
  {
    titulo: "Reto extra: Crew a tope",
    texto: "Si además todos llenáis la batería esa semana, la Crew gana algo más grande: un plan con un partner, como entradas de cine.",
  },
];

const PREGUNTAS = [
  {
    p: "¿Y si alguien no puede venir una semana?",
    r: "El comodín mensual se aplica solo: su racha y la de la Crew siguen.",
  },
  { p: "¿Hay rankings o alguien pierde?", r: "No. La meta es cooperativa: o la conseguís juntos o se intenta la semana siguiente." },
  { p: "¿Y si alguien no tiene coche?", r: "Un café de 1,50 € cuenta igual que un depósito lleno." },
];

export default function ComoFunciona() {
  return (
    <div className="min-h-full bg-white pb-10">
      <Barra titulo="Cómo funciona tu Crew" tono="go" atras="/go/crew" />

      <ol className="space-y-5 px-6 pt-6">
        {PASOS.map((p, i) => (
          <li key={p.titulo} className="flex gap-4">
            <span className="font-display text-[44px] font-extrabold italic leading-[0.8] text-go-yellow [-webkit-text-stroke:1.5px_#0a2543]">
              {i + 1}
            </span>
            <div>
              <h2 className="text-[17px] font-bold text-ink">{p.titulo}</h2>
              <p className="mt-1 text-[14.5px] leading-relaxed text-mute">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mx-5 mt-8 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-paper p-4">
          <h3 className="font-bold text-ink">Tus amigos ven</h3>
          <ul className="mt-2 space-y-1.5 text-[14px] text-ink">
            {["Si has venido", "Tu batería", "Tu racha"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="size-4 text-ok" strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-paper p-4">
          <h3 className="font-bold text-ink">Nunca ven</h3>
          <ul className="mt-2 space-y-1.5 text-[14px] text-ink">
            {["Euros ni litros", "Qué compras", "Estación ni hora"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <X className="size-4 text-[#c43d3d]" strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-5 mt-8">
        <h2 className="text-[20px] font-bold text-disa-ink">Preguntas frecuentes</h2>
        <div className="mt-3 divide-y divide-line">
          {PREGUNTAS.map((q) => (
            <details key={q.p} className="group py-3">
              <summary className="cursor-pointer list-none font-medium text-ink marker:hidden">{q.p}</summary>
              <p className="mt-2 text-[14px] text-mute">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mx-5 mt-6 rounded-2xl bg-go p-4 text-[14px] leading-relaxed text-white">
        Los puntos se pueden copiar; una Crew esperándote, no. Si te vas a otra gasolinera, también rompes la racha de
        tus amigos.
      </p>
    </div>
  );
}
