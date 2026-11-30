"use client";

import Link from "next/link";
import { Check, ChevronRight, Gift, Lightbulb, Lock, Target, Users, Zap } from "lucide-react";
import Bateria, { NumeroBateria } from "@/components/Bateria";
import { AvataresCrew } from "@/components/go";
import { BotonLink, MarcaGo, TituloSeccion } from "@/components/ui";
import { useGo } from "@/lib/store";
import { MISIONES } from "@/lib/data";
import { BONUS_CESTA, ORDEN_SERVICIOS, SERVICIOS, bateria, pct, pistaBateria } from "@/lib/rules";

export default function DisaGo() {
  const s = useGo();
  const valor = bateria(s.semana);
  const llena = valor >= 100;
  const vinieron = s.crew.filter((m) => m.vino).length;
  const pendientes = s.recompensas.filter((r) => !r.canjeada).length;
  const electrico = s.vehiculo?.energia === "Eléctrico";
  const pista = pistaBateria(s.semana, electrico);
  const servicios = ORDEN_SERVICIOS.filter((k) => k !== "primeraVisita" || s.semana.servicios.includes(k));

  return (
    <div className="min-h-full bg-paper pb-8">
      <section className="bg-go-grad px-5 pb-7 pt-5 text-white">
        <div className="flex items-center justify-between">
          <MarcaGo className="text-go-yellow" />
          <span className="text-[13px] text-white/80">Semana {s.semanaNum}</span>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-[14px] text-white/85">Batería de esta semana</p>
            <NumeroBateria valor={valor} className="text-[84px] text-go-yellow" />
          </div>
          <p className="mb-3 max-w-[13ch] text-right text-[13px] leading-snug text-white/80">
            {llena ? "Llena. Tu recompensa te espera." : "Se vacía el lunes. No es una moneda: desbloquea tu recompensa."}
          </p>
        </div>
        <div className="mt-3">
          <Bateria semana={s.semana} />
        </div>
        {pista && (
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-white/12 px-3.5 py-2.5 text-[13.5px] leading-snug text-white">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-go-yellow" />
            <span>{pista}</span>
          </p>
        )}
        {llena && !s.semanalElegida && (
          <BotonLink href="/go/recompensas" className="mt-5">
            <Gift className="size-5" /> Elegir mi recompensa
          </BotonLink>
        )}

        <h2 className="mt-7 text-[15px] font-bold">Qué la llena</h2>
        <ul className="mt-2 divide-y divide-white/10">
          {servicios.map((k) => {
            const hecho = s.semana.servicios.includes(k);
            return (
              <li key={k} className="flex items-center gap-3 py-2.5">
                <span className="size-3.5 rounded-[4px]" style={{ background: SERVICIOS[k].color }} />
                <span className={`flex-1 text-[14.5px] ${hecho ? "" : "text-white/85"}`}>{SERVICIOS[k].label}</span>
                {hecho ? (
                  <span className="flex items-center gap-1 text-[13px] text-go-yellow">
                    <Check className="size-4" strokeWidth={3} /> Sumado
                  </span>
                ) : (
                  <button
                    onClick={() => s.simularServicio(k, `${SERVICIOS[k].label} registrado`)}
                    className="rounded-full border border-white/20 px-2.5 py-0.5 text-[12px] text-white/85 hover:bg-white/10"
                    aria-label={`Simular ${SERVICIOS[k].label}`}
                  >
                    Probar
                  </button>
                )}
                <span className="w-12 text-right font-display text-[18px] font-bold italic tabular-nums">
                  +{pct(SERVICIOS[k].valor)}%
                </span>
              </li>
            );
          })}
          <li className="flex items-center gap-3 py-2.5">
            <span className="size-3.5 rounded-[4px] bg-[repeating-linear-gradient(135deg,#fff_0_3px,#fdc528_3px_6px)]" />
            <span className="flex-1 text-[14.5px] text-white/85">
              Combo {electrico ? "cargador" : "surtidor"} + tienda
              <span className="block text-[12px] text-white/60">En la misma visita</span>
            </span>
            {s.semana.bonusCesta ? (
              <span className="flex items-center gap-1 text-[13px] text-go-yellow">
                <Check className="size-4" strokeWidth={3} /> Sumado
              </span>
            ) : (
              <button
                onClick={() => s.simularCombo()}
                className="rounded-full border border-white/20 px-2.5 py-0.5 text-[12px] text-white/85 hover:bg-white/10"
                aria-label={`Simular ${electrico ? "recarga" : "repostaje"} y compra en tienda en la misma visita`}
              >
                Probar
              </button>
            )}
            <span className="w-12 text-right font-display text-[18px] font-bold italic">+{BONUS_CESTA}%</span>
          </li>
        </ul>
        <p className="mt-3 text-[13px] leading-relaxed text-white/80">
          Cada servicio suma una vez por semana. Repostar y recargar valen lo mismo, y 70 litros valen igual que 20:
          gana quien viene, no quien más gasta.
        </p>
      </section>

      <section className="mt-6 px-5">
        <TituloSeccion>Misiones para ti</TituloSeccion>
        <p className="mt-1 text-[13.5px] text-mute">Elegidas según cómo usas DISA. Suman batería, no racha.</p>
        <div className="mt-3 space-y-2.5">
          {MISIONES[s.persona].map((m) => {
            const hecha = s.semana.servicios.includes(m.servicio);
            return (
              <div key={m.id} className="flex items-center gap-3 rounded-2xl bg-white p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky/60 text-disa">
                  <Target className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink">{m.titulo}</p>
                  <p className="text-[13px] text-mute">{m.detalle}</p>
                </div>
                {hecha ? (
                  <Check className="size-5 text-ok" strokeWidth={3} aria-label="Hecha" />
                ) : (
                  <button
                    onClick={() => s.simularServicio(m.servicio, "Misión completada")}
                    className="rounded-full bg-go-grad px-3 py-1.5 text-[12.5px] font-bold text-white"
                  >
                    Hacer
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 px-5">
        <Link href="/go/crew" className="rounded-2xl bg-white p-4">
          <Users className="size-6 text-disa" />
          <p className="mt-3 font-bold text-ink">{s.crewNombre}</p>
          <p className="text-[13px] text-mute">
            {vinieron} de {s.crew.length} esta semana
          </p>
          <div className="mt-3 [&_span.ring-2]:ring-white">
            <AvataresCrew crew={s.crew} size={26} />
          </div>
        </Link>
        <Link href="/go/racha" className="rounded-2xl bg-white p-4">
          <Zap className="size-6 text-disa" />
          <p className="mt-3 font-bold text-ink">Racha DISA</p>
          <p className="text-[13px] text-mute">Semanas seguidas</p>
          <p className="mt-1 font-display text-[36px] font-extrabold italic leading-none text-disa">{s.racha}</p>
        </Link>
        <Link href="/go/recompensas" className="col-span-2 flex items-center gap-3 rounded-2xl bg-white p-4">
          <Gift className="size-6 text-disa" />
          <span className="flex-1">
            <span className="block font-bold text-ink">Recompensas</span>
            <span className="block text-[13px] text-mute">
              {pendientes ? `${pendientes} por canjear` : "Llena la batería para desbloquear la de esta semana"}
            </span>
          </span>
          <ChevronRight className="size-5 text-mute" />
        </Link>
      </section>

      <section className="mx-5 mt-6 rounded-2xl bg-white p-5">
        <h2 className="font-bold text-ink">Tus puntos siguen igual</h2>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13.5px]">
          <dt className="font-medium text-disa">Puntos DISA</dt>
          <dt className="font-medium text-go">Batería DISA GO</dt>
          <dd className="text-mute">Miden cuánto gastas. Se acumulan y se canjean.</dd>
          <dd className="text-mute">Mide si vienes. Se vacía cada lunes y desbloquea metas.</dd>
        </dl>
        <p className="mt-3 text-[13px] text-mute">Cada compra te da las dos cosas a la vez.</p>
      </section>

      <div className="mx-5 mt-4 flex gap-3">
        <Link href="/go/mi-ano" className="flex-1 rounded-2xl bg-white p-4 text-center text-[14px] font-bold text-disa">
          Mi año
        </Link>
        <Link
          href="/perfil/privacidad"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white p-4 text-[14px] font-bold text-disa"
        >
          <Lock className="size-4" /> Privacidad
        </Link>
      </div>
    </div>
  );
}
