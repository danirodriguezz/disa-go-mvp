"use client";

import Image from "next/image";
import Link from "next/link";
import { Car, CreditCard, FileText, Fuel, Gift, IdCard, PlugZap, Ticket, Zap } from "lucide-react";
import { usePersona, useGo } from "@/lib/store";

const ACCIONES = [
  { label: "Mi cuenta", icono: IdCard, href: "/perfil/privacidad" },
  { label: "Pago móvil", icono: Fuel, href: "/estacion" },
  { label: "DISA GO", icono: Zap, href: "/go", nuevo: true },
  { label: "Catálogo", icono: Gift, href: "/go/recompensas" },
  { label: "Movimientos", icono: FileText, href: "/estacion/pago" },
  { label: "Mis canjes", icono: Ticket, href: "/go/recompensas" },
  { label: "Código de colectivo", icono: CreditCard, href: "/rookie" },
  { label: "Recarga eléctrica", icono: PlugZap, href: "/estacion" },
  { label: "Lavados", icono: Car, href: "/go" },
];

export default function Acciones() {
  const persona = usePersona();
  const puntos = useGo((s) => s.puntos);
  return (
    <div className="relative bg-white pb-8">
      <div className="absolute right-0 top-0 h-28 w-40 rounded-bl-[48px] bg-gradient-to-br from-disa to-[#62bfdc]">
        <Image src="/brand/disa-wordmark-white.png" alt="DISA" width={84} height={23} className="absolute bottom-6 right-6" />
      </div>
      <div className="px-6 pt-8">
        <p className="text-[34px] leading-none text-olive">¡Hola,</p>
        <p className="text-[40px] font-medium leading-tight text-olive">{persona.nombre}!</p>
        <h1 className="mt-3 text-[28px] font-black text-ink">¿Qué necesitas?</h1>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 px-5">
        {ACCIONES.map(({ label, icono: Icono, href, nuevo }) => (
          <Link
            key={label}
            href={href}
            className={`relative flex aspect-[1/0.92] flex-col items-center justify-center gap-2 rounded-xl border-2 p-2 text-center ${
              nuevo ? "border-go bg-go-grad text-white" : "border-line text-disa"
            }`}
          >
            {nuevo && (
              <span className="absolute -top-2 right-2 rounded-full bg-go-yellow px-2 py-0.5 text-[10.5px] font-bold text-go">
                Nuevo
              </span>
            )}
            <Icono className={`size-9 ${nuevo ? "text-go-yellow" : ""}`} strokeWidth={1.5} />
            <span className="text-[14px] font-bold leading-tight">{label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-8 border-t border-line pt-6 text-center">
        <p className="text-[24px] font-black text-mute">llevas acumulados</p>
        <p className="font-display text-[72px] font-extrabold leading-none text-disa">{puntos}</p>
        <p className="text-[22px] font-black text-mute">puntos</p>
      </div>
    </div>
  );
}
