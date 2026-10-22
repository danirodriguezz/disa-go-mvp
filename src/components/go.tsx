"use client";

import Link from "next/link";
import { Check, ChevronRight, Coffee, Gift, Sparkles, Ticket, Zap } from "lucide-react";
import Bateria, { NumeroBateria } from "./Bateria";
import { Inicial, MarcaGo } from "./ui";
import { useGo } from "@/lib/store";
import { bateria } from "@/lib/rules";
import type { Miembro, Recompensa } from "@/lib/data";

/** Tarjeta resumen de DISA GO que vive dentro del Inicio de Mi Energía DISA. */
export function TarjetaGo() {
  const s = useGo();
  const valor = bateria(s.semana);
  const vinieron = s.crew.filter((m) => m.vino).length;
  return (
    <Link href="/go" className="block rounded-3xl bg-go-grad p-5 text-white shadow-[0_18px_40px_-18px_rgba(10,37,67,.7)] ring-1 ring-white/30">
      <div className="flex items-center justify-between">
        <MarcaGo className="text-[19px] text-white" />
        <span className="text-[12.5px] text-white/80">Semana {s.semanaNum}</span>
      </div>
      <div className="mt-4 flex items-end gap-3">
        <div className="flex-1">
          <Bateria semana={s.semana} size="md" />
        </div>
        <NumeroBateria valor={valor} className="text-[40px] text-go-yellow" />
      </div>
      <p className="mt-1 text-[12.5px] text-white/80">Batería de la semana · se vacía el lunes</p>
      <div className="mt-4 flex items-center gap-3 whitespace-nowrap border-t border-white/10 pt-4 text-[13.5px]">
        <span className="flex items-center gap-1.5">
          <Zap className="size-4 text-go-yellow" fill="currentColor" strokeWidth={0} />
          Racha de <strong className="font-display text-[17px] italic">{s.racha}</strong>
        </span>
        <span className="h-4 w-px bg-white/20" />
        <span className="flex items-center gap-2">
          <AvataresCrew crew={s.crew} size={22} />
          {vinieron}/{s.crew.length} esta semana
        </span>
        <ChevronRight className="ml-auto size-5 text-white/75" />
      </div>
    </Link>
  );
}

export function AvataresCrew({ crew, size = 28 }: { crew: Miembro[]; size?: number }) {
  return (
    <span className="flex -space-x-1.5">
      {crew.map((m) => (
        <span key={m.id} className="relative rounded-full ring-2 ring-go">
          <Inicial nombre={m.nombre} color={m.color} size={size} />
          {m.vino && (
            <span className="absolute -bottom-0.5 -right-0.5 grid size-3 place-items-center rounded-full bg-ok ring-1 ring-go">
              <Check className="size-2" strokeWidth={4} />
            </span>
          )}
        </span>
      ))}
    </span>
  );
}

const ICONO_TIPO = { bienvenida: Coffee, semanal: Gift, crew: Sparkles, hito: Zap, rookie: Ticket };
const DONDE = { tienda: "Recógelo en la tienda", app: "Se aplica sola al pagar en la app", lavado: "Enseña el código en el lavado" };

export function FilaRecompensa({ r }: { r: Recompensa }) {
  const Icono = ICONO_TIPO[r.tipo];
  return (
    <Link
      href={`/go/recompensas?id=${r.id}`}
      className={`flex items-center gap-3 rounded-2xl border p-3.5 ${r.canjeada ? "border-line opacity-55" : "border-sun bg-sun-soft"}`}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-go-grad text-go-yellow">
        <Icono className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-ink">{r.titulo}</span>
        <span className="block text-[13px] text-mute">
          {r.canjeada ? "Canjeada" : `${DONDE[r.recoger]}${r.caducaDias ? ` · caduca en ${r.caducaDias} días` : ""}`}
        </span>
      </span>
      {!r.canjeada && <ChevronRight className="size-5 text-mute" />}
    </Link>
  );
}
