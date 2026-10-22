"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Boton } from "@/components/ui";
import { useHistoria } from "@/components/StoryBar";
import { useGo } from "@/lib/store";

export default function Bienvenida() {
  const { empezar, salir } = useHistoria();
  const aplicar = useGo((s) => s.aplicarMomento);
  const router = useRouter();

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-white">
      {/* Formas de la pantalla de carga de la app real */}
      <div aria-hidden className="pointer-events-none absolute -left-10 -top-24 h-[300px] w-[150%] -rotate-[17deg]">
        <div className="absolute inset-x-0 top-0 h-[230px] rounded-b-[40px] bg-gradient-to-br from-disa to-[#62bfdc]" />
        <div className="absolute left-[38%] right-0 top-[205px] h-12 rounded-bl-[30px] bg-sun" />
      </div>

      <div className="relative flex flex-1 flex-col px-7 pb-8 pt-[200px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          <Image src="/brand/disa-logo-full.png" alt="DISA, siente nuestra energía" width={220} height={117} priority />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.5 }}
          className="mt-10 flex flex-1 flex-col"
        >
          <p className="font-display text-[15px] font-bold italic text-olive">Nuevo en Mi Energía DISA</p>
          <h1 className="mt-1 font-display text-[44px] font-extrabold italic leading-[0.95] tracking-tight text-go">
            Vive un año
            <br />
            con Lucía
          </h1>
          <p className="mt-3 max-w-[30ch] text-[15px] leading-relaxed text-mute">
            Así es como una joven de 21 años elige DISA frente a la low-cost, vuelve cada semana y no quiere
            irse. Recorrido guiado de unos dos minutos.
          </p>

          <div className="mt-auto space-y-3 pt-8">
            <Boton tono="go" onClick={empezar}>
              Empezar la historia
            </Boton>
            <Boton
              tono="outline"
              onClick={() => {
                salir();
                aplicar("dia-0");
                router.push("/inicio");
              }}
            >
              Explorar la app por mi cuenta
            </Boton>
          </div>
          <p className="mt-5 text-center text-[12px] text-mute">
            Prototipo del equipo DISA GO para el Hackathon Talento Canario
          </p>
        </motion.div>
      </div>
    </div>
  );
}
