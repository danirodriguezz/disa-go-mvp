"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import QRCode from "qrcode";
import { Check, Coffee, Droplets, Fuel, Gift, PlugZap, Sandwich, Star, X } from "lucide-react";
import { Barra, Boton } from "@/components/ui";
import { FilaRecompensa } from "@/components/go";
import { NumeroBateria } from "@/components/Bateria";
import { useGo } from "@/lib/store";
import { OPCIONES_SEMANALES, type OpcionRecompensa, type Recompensa } from "@/lib/data";
import { bateria, eur, pistaBateria } from "@/lib/rules";

const ICONOS: Record<OpcionRecompensa["icono"], typeof Coffee> = {
  cafe: Coffee,
  descuento: Fuel,
  puntos: Star,
  recarga: PlugZap,
  lavado: Droplets,
  snack: Sandwich,
};

function Detalle({ r, cerrar }: { r: Recompensa; cerrar: () => void }) {
  const canjear = useGo((s) => s.canjear);
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(r.codigo, { margin: 1, width: 360, color: { dark: "#0a2543", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, [r.codigo]);

  const app = r.recoger === "app";
  return (
    <motion.div
      className="fixed inset-0 z-[55] flex items-end bg-black/45"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={cerrar}
    >
      <motion.div
        role="dialog"
        aria-label={r.titulo}
        className="w-full rounded-t-3xl bg-white p-6 pb-8"
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        exit={{ y: 80 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-bold text-olive">
              {r.caducaDias ? `Caduca en ${r.caducaDias} días` : "No caduca"}
            </p>
            <h2 className="mt-1 text-[22px] font-bold leading-tight text-ink">{r.titulo}</h2>
            <p className="mt-1 text-[14px] text-mute">{r.detalle}</p>
          </div>
          <button onClick={cerrar} aria-label="Cerrar" className="grid size-9 shrink-0 place-items-center rounded-full bg-paper">
            <X className="size-5" />
          </button>
        </div>

        {r.canjeada ? (
          <p className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-paper p-4 font-bold text-ok">
            <Check className="size-5" /> Canjeada
          </p>
        ) : app ? (
          <p className="mt-6 rounded-2xl bg-ok/10 p-4 text-[14.5px] text-ink">
            No tienes que enseñar nada: se aplica sola la próxima vez que pagues desde la app.
          </p>
        ) : (
          <div className="mt-5 text-center">
            {qr && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={`Código ${r.codigo}`} className="mx-auto size-44" />
            )}
            <p className="mt-2 font-display text-[26px] font-bold italic tracking-[0.12em] text-go">{r.codigo}</p>
            <p className="mt-1 text-[14px] text-mute">
              {r.recoger === "tienda" ? "Enséñalo en la caja de la tienda." : "Enséñalo en el túnel de lavado."}
            </p>
          </div>
        )}

        {!r.canjeada && (
          <Boton
            tono="go"
            className="mt-5"
            onClick={() => {
              canjear(r.id);
              cerrar();
            }}
          >
            {app ? "Entendido" : "Ya lo he recogido"}
          </Boton>
        )}
      </motion.div>
    </motion.div>
  );
}

function Recompensas() {
  const s = useGo();
  const router = useRouter();
  const params = useSearchParams();
  const [eleccion, setEleccion] = useState<string | null>(null);
  const abierta = s.recompensas.find((r) => r.id === params.get("id"));
  const valor = bateria(s.semana);
  const llena = valor >= 100;
  const opciones = OPCIONES_SEMANALES[s.persona];
  const activas = s.recompensas.filter((r) => !r.canjeada);
  const usadas = s.recompensas.filter((r) => r.canjeada);

  return (
    <div className="min-h-full bg-paper pb-8">
      <Barra titulo="Recompensas" tono="go" atras="/go" />

      {llena && !s.semanalElegida ? (
        <section className="bg-go-grad px-5 pb-7 pt-3 text-white">
          <p className="flex items-center gap-2 text-[14px] text-go-yellow">
            <Gift className="size-4" /> Batería llena
          </p>
          <h1 className="mt-1 font-display text-[36px] font-extrabold italic leading-none">Elige tu recompensa</h1>
          <p className="mt-2 text-[14px] text-white/85">Pensadas para ti según tus visitas. Caduca a los 14 días.</p>

          <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Recompensas de la semana">
            {opciones.map((o) => {
              const Icono = ICONOS[o.icono];
              const activa = eleccion === o.id;
              return (
                <button
                  key={o.id}
                  role="radio"
                  aria-checked={activa}
                  onClick={() => setEleccion(o.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl p-4 text-left transition ${
                    activa ? "bg-go-yellow text-go" : "bg-white/12 text-white"
                  }`}
                >
                  <Icono className="size-6 shrink-0" />
                  <span className="flex-1">
                    <span className="flex items-center gap-2 font-bold">
                      {o.titulo}
                      {o.paraTi && (
                        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] ${activa ? "bg-go-grad text-go-yellow" : "bg-go-yellow text-go"}`}>
                          Para ti
                        </span>
                      )}
                    </span>
                    <span className={`block text-[13px] ${activa ? "text-go/80" : "text-white/80"}`}>{o.detalle}</span>
                  </span>
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${
                      activa ? "border-go bg-go-grad text-go-yellow" : "border-white/40"
                    }`}
                  >
                    {activa && <Check className="size-3.5" strokeWidth={4} />}
                  </span>
                </button>
              );
            })}
          </div>
          <Boton className="mt-5" disabled={!eleccion} onClick={() => eleccion && s.elegirRecompensa(eleccion)}>
            Elegir
          </Boton>
          {s.ahorroMes > 0 && (
            <p className="mt-4 text-center text-[13.5px] text-white/85">
              Este mes has ahorrado <strong className="text-go-yellow">{eur(s.ahorroMes)}</strong>
            </p>
          )}
        </section>
      ) : (
        <section className="bg-go-grad px-5 pb-7 pt-3 text-white">
          {s.semanalElegida ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <p className="flex items-center gap-2 text-[14px] text-go-yellow">
                <Check className="size-4" strokeWidth={3} /> Recompensa de la semana elegida
              </p>
              <p className="mt-2 text-[15px] text-white/85">
                La próxima se desbloquea cuando vuelvas a llenar la batería. El lunes empieza de cero.
              </p>
            </motion.div>
          ) : (
            <>
              <p className="text-[14px] text-white/85">Tu batería está al</p>
              <NumeroBateria valor={valor} className="text-[56px] text-go-yellow" />
              <p className="mt-1 text-[15px] text-white/85">
                {pistaBateria(s.semana, s.vehiculo?.energia === "Eléctrico") ??
                  `Te falta un ${Math.round(100 - valor)} % para desbloquear tu recompensa de la semana.`}
              </p>
            </>
          )}
          {s.ahorroMes > 0 && (
            <p className="mt-4 text-[13.5px] text-white/80">
              Este mes has ahorrado <strong className="text-go-yellow">{eur(s.ahorroMes)}</strong>
            </p>
          )}
        </section>
      )}

      <section className="mt-6 px-5">
        <h2 className="text-[20px] font-bold text-disa-ink">Para canjear</h2>
        {activas.length ? (
          <div className="mt-3 space-y-2.5">
            {activas.map((r) => (
              <FilaRecompensa key={r.id} r={r} />
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[14px] text-mute">Llena tu batería o cumple con tu Crew para conseguir la siguiente.</p>
        )}
        <p className="mt-4 text-[13px] text-mute">
          Si pagas desde la app se aplican solas. Si pagas en caja, enseña el código.
        </p>
      </section>

      {usadas.length > 0 && (
        <section className="mt-6 px-5">
          <h2 className="text-[16px] font-bold text-mute">Canjeadas</h2>
          <div className="mt-3 space-y-2.5">
            {usadas.map((r) => (
              <FilaRecompensa key={r.id} r={r} />
            ))}
          </div>
        </section>
      )}

      <AnimatePresence>
        {abierta && <Detalle r={abierta} cerrar={() => router.replace("/go/recompensas")} />}
      </AnimatePresence>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Recompensas />
    </Suspense>
  );
}
