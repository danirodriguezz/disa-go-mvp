"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Gift, ShoppingBag, Ticket } from "lucide-react";
import Bateria, { NumeroBateria } from "@/components/Bateria";
import { BotonLink, Boton } from "@/components/ui";
import { useGo } from "@/lib/store";
import { BONUS_CESTA, SERVICIOS, bateria, eur, pct } from "@/lib/rules";

const fila = "flex justify-between border-t border-line py-2 text-[14.5px]";

export default function PagoCompletado() {
  const s = useGo();
  const electrico = s.vehiculo?.energia === "Eléctrico";
  const pagado = useRef(false);
  const [recibo, setRecibo] = useState(false);

  // Si se llega aquí sin pagar (enlace directo), se paga al entrar.
  useEffect(() => {
    if (!pagado.current && !useGo.getState().ultimoPago) {
      pagado.current = true;
      useGo.getState().pagar();
    }
  }, []);

  const p = s.ultimoPago;
  if (!p) return null;
  const valor = bateria(s.semana);
  const llena = valor >= 100;
  const sumado = p.servicios.reduce((a, k) => a + SERVICIOS[k].valor, 0);
  const desglose = [
    ...p.servicios.map((k) => `${SERVICIOS[k].label} +${pct(SERVICIOS[k].valor)} %`),
    ...(p.tienda ? [`Tienda +${pct(SERVICIOS.tienda.valor)} %`] : []),
    ...(p.tienda && s.semana.bonusCesta ? [`Combo cesta +${BONUS_CESTA} %`] : []),
  ].join(" · ");
  const pendienteTienda = s.recompensas.find((r) => r.recoger === "tienda" && !r.canjeada);
  const crewTope = s.recompensas.find((r) => r.id === `r-crew-tope-${s.semanaNum}`);

  return (
    <div className="min-h-full bg-paper pb-8">
      <div className="bg-white px-6 pb-4 pt-7 text-center">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 12, stiffness: 200 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-ok text-white"
        >
          <Check className="size-8" strokeWidth={3} />
        </motion.span>
        <h1 className="mt-3 text-[20px] font-bold text-ink">Pago completado</h1>
        <p className="font-display text-[48px] font-extrabold italic leading-none text-disa tabular-nums">
          {eur(p.importe - p.descuento + (p.tienda?.importe ?? 0))}
        </p>
        <p className="mt-1.5 text-[14px] text-mute">
          {p.energia} · {p.unidad === "L" ? "Surtidor" : "Cargador"} {p.surtidor} ·{" "}
          <strong className="text-disa">+{p.puntos + (p.tienda?.puntos ?? 0)} puntos</strong>
        </p>
        {p.descuento > 0 && (
          <p className="mt-1 text-[14px] font-medium text-ok">Tu recompensa se ha aplicado sola: −{eur(p.descuento)}</p>
        )}

        <button
          onClick={() => setRecibo((v) => !v)}
          aria-expanded={recibo}
          className="mx-auto mt-2 flex items-center gap-1 py-1.5 text-[14px] font-medium text-disa"
        >
          {recibo ? "Ocultar recibo" : "Ver recibo"}
          <ChevronDown className={`size-4 transition ${recibo ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence initial={false}>
          {recibo && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden text-left"
            >
              <div className={fila}>
                <span className="text-mute">{p.estacion}</span>
                <span>{eur(p.importe)}</span>
              </div>
              <div className={fila}>
                <span className="text-mute">{p.unidad === "L" ? "Litros" : "Energía"}</span>
                <span>
                  {p.cantidad.toLocaleString("es-ES", { maximumFractionDigits: 2 })} {p.unidad}
                </span>
              </div>
              {p.tienda && (
                <div className={fila}>
                  <span className="text-mute">Tienda</span>
                  <span>{eur(p.tienda.importe)}</span>
                </div>
              )}
              <p className="border-t border-line pt-2 text-[12px] text-mute">
                Los puntos Mi Energía DISA dependen del combustible, sus aditivos y la cantidad, y no caducan.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lo nuevo: el pago está conectado con la batería */}
      <div className="mx-5 mt-4 rounded-3xl bg-go-grad p-5 text-white">
        <div className="flex items-baseline justify-between">
          <p className="font-bold">Tu batería de la semana</p>
          <NumeroBateria valor={valor} className="text-[34px] text-go-yellow" />
        </div>
        <div className="mt-3">
          <Bateria semana={s.semana} size="md" />
        </div>
        <p className="mt-2 text-[13px] text-white/85">{desglose}</p>
        {llena && (
          <BotonLink href="/go/recompensas" className="mt-4">
            <Gift className="size-5" /> Batería llena: elige tu recompensa
          </BotonLink>
        )}
      </div>

      {crewTope && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.5, type: "spring", damping: 16 }}
        >
          <Link href="/go/crew" className="mx-5 mt-4 flex items-center gap-3 rounded-3xl bg-go-yellow p-5 text-go">
            <Ticket className="size-8 shrink-0" />
            <span>
              <span className="block font-display text-[22px] font-extrabold italic leading-none">¡Crew a tope!</span>
              <span className="mt-1 block text-[14px]">
                Todos habéis llenado la batería. Desbloqueado: {crewTope.titulo}.
              </span>
            </span>
          </Link>
        </motion.div>
      )}

      {/* Respuesta al feedback de DISA: pagar sin caja no debe vaciar la tienda */}
      {!p.tienda && (
        <div className="mx-5 mt-4 rounded-3xl border-2 border-dashed border-sun bg-white p-5">
          <p className="flex items-center gap-2 font-bold text-ink">
            <ShoppingBag className="size-5 text-disa" /> ¿Pasas por la tienda?
          </p>
          <p className="mt-1 text-[14px] text-mute">
            {pendienteTienda ? `Te espera dentro: ${pendienteTienda.titulo}. ` : ""}
            Si compras algo ahora, el combo {electrico ? "cargador" : "surtidor"} + tienda suma un {BONUS_CESTA} % extra a tu batería.
          </p>
          <Boton tono="outline" className="mt-4" onClick={s.comprarEnTienda}>
            Comprar en la tienda
          </Boton>
        </div>
      )}

      <div className="mx-5 mt-4 rounded-3xl bg-white p-5">
        <p className="text-[13px] font-bold text-mute">En la low-cost</p>
        <p className="mt-1 text-[14.5px] text-ink">{electrico ? "Recargar" : "Repostar"}, ir a caja, hacer cola y pagar.</p>
        <p className="mt-3 text-[13px] font-bold text-mute">Con DISA GO</p>
        <p className="mt-1 text-[14.5px] text-ink">
          {electrico ? "Recargar" : "Repostar"} e irte, con la batería un {pct(sumado)} % más llena.
        </p>
      </div>

      <Link href="/go" className="mx-5 mt-4 block py-2 text-center text-[15px] font-bold text-disa">
        Ver mi semana
      </Link>
    </div>
  );
}
