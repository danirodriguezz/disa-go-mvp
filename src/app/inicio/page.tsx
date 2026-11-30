"use client";

import Link from "next/link";
import Image from "next/image";
import { Car, Fuel, MapPin, PlugZap, ScanLine } from "lucide-react";
import { CabeceraHola, TituloSeccion } from "@/components/ui";
import { FilaRecompensa, TarjetaGo } from "@/components/go";
import { useGo } from "@/lib/store";
import { ESTACION_ACTUAL } from "@/lib/data";
import { eur } from "@/lib/rules";

export default function Inicio() {
  const puntos = useGo((s) => s.puntos);
  const ahorro = useGo((s) => s.ahorroMes);
  const recompensas = useGo((s) => s.recompensas).filter((r) => !r.canjeada);
  const vehiculo = useGo((s) => s.vehiculo);
  const electrico = vehiculo?.energia === "Eléctrico";

  const accesos = [
    { href: "/estacion", label: "Pago móvil", icono: Fuel },
    { href: "/estacion", label: "Recarga", icono: PlugZap },
    { href: "/go", label: "Lavados", icono: Car },
    { href: "/mapa", label: "Estaciones", icono: MapPin },
  ];

  return (
    <div className="bg-white pb-6">
      <CabeceraHola />

      <div className="-mt-10 space-y-4 px-5">
        <TarjetaGo />

        {/* Un solo saldo en euros: puntos y DISA GO se suman */}
        <div className="flex items-stretch overflow-hidden rounded-2xl border border-line">
          <div className="flex flex-1 items-center gap-3 bg-sun px-4 py-3">
            <Image src="/brand/disa-wordmark.png" alt="DISA" width={58} height={16} />
            <span className="text-[13px] font-medium text-disa-ink">Tu Club</span>
          </div>
          <div className="px-4 py-2 text-right">
            <p className="font-display text-[26px] font-extrabold leading-none text-disa">{puntos}</p>
            <p className="text-[12px] text-mute">puntos</p>
          </div>
        </div>
        {/* El día 0 no hay ahorro: no se enseña «0,00 €» */}
        {ahorro > 0 && (
          <p className="text-center text-[14px] text-mute">
            Este mes has ahorrado <strong className="text-ok">{eur(ahorro)}</strong>
          </p>
        )}
      </div>

      <Link
        href="/estacion"
        className="mx-5 mt-5 flex items-center gap-3 rounded-2xl bg-sky/60 p-4 text-disa-ink"
      >
        <ScanLine className="size-7 shrink-0 text-disa" />
        <span className="flex-1">
          <span className="block font-bold">¿Estás en {electrico ? "DISA Chil" : ESTACION_ACTUAL.nombre}?</span>
          <span className="block text-[13px] text-mute">
            {electrico ? "Te proponemos un cargador libre" : "Te proponemos el surtidor y pagas sin pasar por caja"}
          </span>
        </span>
      </Link>

      <div className="mt-5 grid grid-cols-4 gap-2.5 px-5">
        {accesos.map(({ href, label, icono: Icono }) => (
          <Link key={label} href={href} className="flex flex-col items-center gap-1.5 text-center">
            <span className="grid aspect-square w-full place-items-center rounded-2xl border border-line bg-white">
              <Icono className="size-8 text-disa" strokeWidth={1.6} />
            </span>
            <span className="text-[13px] text-mute">{label}</span>
          </Link>
        ))}
      </div>

      {recompensas.length > 0 && (
        <section className="mt-7 px-5">
          <TituloSeccion>Tus recompensas</TituloSeccion>
          <div className="mt-3 space-y-2.5">
            {recompensas.slice(0, 3).map((r) => (
              <FilaRecompensa key={r.id} r={r} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-7 px-5">
        <TituloSeccion>Promociones</TituloSeccion>
        <div className="app-scroll -mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5">
          <article className="w-[78%] shrink-0 snap-start rounded-2xl bg-sun p-4">
            <p className="font-display text-[22px] font-extrabold italic leading-none text-disa-ink">Descuento Express</p>
            <p className="mt-1 text-[14px] text-disa-ink">Martes y jueves, la mejor calidad al mejor precio.</p>
          </article>
          <article className="w-[78%] shrink-0 snap-start rounded-2xl bg-sky p-4">
            <p className="font-display text-[22px] font-extrabold italic leading-none text-disa-ink">DISA Electricidad</p>
            <p className="mt-1 text-[14px] text-disa-ink">Energía 100 % renovable para tu casa.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
