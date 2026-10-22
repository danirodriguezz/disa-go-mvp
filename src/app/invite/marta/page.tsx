"use client";

import { Coffee, Lock } from "lucide-react";
import { BotonLink, Inicial, MarcaGo } from "@/components/ui";
import { useGo } from "@/lib/store";

export default function Invitacion() {
  const crew = useGo((s) => s.crew);
  return (
    <div className="flex min-h-full flex-col bg-go-grad px-6 pb-8 pt-8 text-white">
      <MarcaGo className="text-go-yellow" />

      <h1 className="mt-10 font-display text-[40px] font-extrabold italic leading-[0.95]">
        Marta te invita
        <br />a su Crew
      </h1>
      <p className="mt-3 max-w-[32ch] text-[15px] leading-relaxed text-white/85">
        Una Crew es un grupo de 2 a 5 amigos. Cada semana que todos pasáis por DISA, ganáis una recompensa
        juntos.
      </p>

      <ul className="mt-7 flex items-center gap-3" aria-label="Miembros de la Crew">
        {crew.map((m) => (
          <li key={m.id} className="flex flex-col items-center gap-1.5">
            {m.yo ? (
              <span className="grid size-14 place-items-center rounded-full border-2 border-dashed border-go-yellow font-display text-xl font-bold italic text-go-yellow">
                Tú
              </span>
            ) : (
              <Inicial nombre={m.nombre} color={m.color} size={56} />
            )}
            <span className="text-[13px] text-white/80">{m.yo ? "Falta 1" : m.nombre}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center gap-4 rounded-2xl bg-go-yellow p-4 text-go">
        <Coffee className="size-9 shrink-0" />
        <div>
          <p className="font-bold">Café de bienvenida</p>
          <p className="text-[14px]">Listo en tu primera visita. Lo recoges en la tienda.</p>
        </div>
      </div>

      <div className="mt-auto pt-8">
        <BotonLink href="/onboarding">Unirme a la Crew</BotonLink>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] text-white/80">
          <Lock className="size-3.5" /> Tus amigos nunca ven lo que gastas ni dónde repostas.
        </p>
      </div>
    </div>
  );
}
