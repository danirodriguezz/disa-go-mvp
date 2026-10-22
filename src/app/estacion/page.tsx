"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Coffee, MapPin, PlugZap, ScanLine, ShoppingBag, Wifi } from "lucide-react";
import { Barra, Boton } from "@/components/ui";
import { useGo } from "@/lib/store";
import { ESTACION_ACTUAL } from "@/lib/data";

function Matricula({ texto }: { texto: string }) {
  return (
    <span className="inline-flex items-stretch overflow-hidden rounded-md border-2 border-ink bg-white font-display text-[26px] font-bold tracking-[0.1em] text-ink">
      <span className="flex w-6 flex-col items-center justify-end bg-[#1f4fb4] pb-0.5 text-[10px] font-bold tracking-normal text-white">
        E
      </span>
      <span className="px-3 py-0.5">{texto}</span>
    </span>
  );
}

export default function EstacionDetectada() {
  const s = useGo();
  const router = useRouter();
  const electrico = s.vehiculo?.energia === "Eléctrico";
  const leeMatricula = s.privacidad.matricula && !!s.vehiculo;
  const estacion = electrico ? "DISA Chil" : ESTACION_ACTUAL.nombre;

  if (!s.vehiculo) {
    return (
      <div className="min-h-full bg-white">
        <Barra titulo="Estás en DISA" atras="/inicio" />
        <div className="p-6">
          <p className="text-[15px] text-mute">
            No tienes vehículo, pero tu visita cuenta igual: un café o una compra en la tienda llenan tu batería y
            mantienen tu racha.
          </p>
          <div className="mt-5 space-y-3">
            <Boton tono="go" onClick={() => s.simularServicio("cafe", "Café en la cafetería")}>
              <Coffee className="size-5" /> Tomar un café · +20 %
            </Boton>
            <Boton tono="outline" onClick={() => s.simularServicio("tienda", "Compra en tienda")}>
              <ShoppingBag className="size-5" /> Comprar en la tienda · +13 %
            </Boton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-paper">
      <Barra titulo="Pago móvil" atras="/inicio" />

      <div className="bg-disa px-6 pb-8 pt-2 text-white">
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-ok px-3 py-1 text-[13px] font-bold"
        >
          <Wifi className="size-4" /> Estación detectada
        </motion.span>
        <h1 className="mt-3 text-[26px] font-bold leading-tight">{estacion}</h1>
        <p className="mt-1 flex items-center gap-1.5 text-[14px] text-white/85">
          <MapPin className="size-4" /> Las Palmas de Gran Canaria
        </p>
      </div>

      <div className="-mt-5 flex-1 px-5">
        <div className="rounded-3xl bg-white p-6 shadow-[0_12px_32px_-16px_rgba(0,60,120,.35)]">
          <p className="text-[14px] text-mute">{electrico ? "Cargador propuesto" : "Tu surtidor"}</p>
          <p className="font-display text-[72px] font-extrabold italic leading-[0.9] text-disa">
            {electrico ? 2 : s.surtidor}
          </p>

          <div className="mt-5 border-t border-line pt-5">
            {leeMatricula ? (
              <>
                <div className="flex items-center gap-3">
                  <Matricula texto={s.vehiculo.matricula} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2.5 py-1 text-[12.5px] font-bold text-ok">
                    <ScanLine className="size-3.5" /> Matrícula leída
                  </span>
                </div>
                <p className="mt-3 text-[15px] text-ink">
                  {s.vehiculo.alias} · {s.vehiculo.energia}
                </p>
              </>
            ) : (
              <p className="text-[14px] text-mute">
                Has desactivado el reconocimiento de matrícula. Confirma tu surtidor y listo.
              </p>
            )}
          </div>
        </div>

        <p className="mt-4 px-1 text-[13.5px] leading-relaxed text-mute">
          {electrico
            ? "Tu recarga cuenta igual que un repostaje: +33 % de batería."
            : "Pagas desde la app y te vas: sin caja y sin cola. Tus recompensas activas se aplican solas."}
        </p>
      </div>

      <div className="space-y-2 px-5 pb-8 pt-5">
        <Boton
          onClick={() => {
            if (electrico) s.setSurtidor(2);
            router.push("/estacion/repostando");
          }}
        >
          {electrico ? (
            <>
              <PlugZap className="size-5" /> Empezar a cargar
            </>
          ) : (
            "Llenar depósito"
          )}
        </Boton>
        <Link href="/estacion/surtidor" className="block py-2 text-center text-[14px] font-medium text-disa underline underline-offset-4">
          {electrico ? "Elegir otro cargador" : "Elegir otro surtidor"}
        </Link>
      </div>
    </div>
  );
}
