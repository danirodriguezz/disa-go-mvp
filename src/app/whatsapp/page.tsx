"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ChevronLeft, Phone, Video, Zap } from "lucide-react";
import { Inicial } from "@/components/ui";

const burbuja = "max-w-[82%] rounded-2xl px-3 py-2 text-[15px] leading-snug shadow-sm";

/** Chat simulado: la invitación llega de una amiga, no de un anuncio. */
export default function Chat() {
  return (
    <div className="flex min-h-full flex-col bg-[#ece5dd]">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-[#1f7a6c] px-3 py-3 text-white">
        <ChevronLeft className="size-6" aria-hidden />
        <Inicial nombre="Marta" color="#005ba9" size={38} />
        <div className="flex-1">
          <p className="font-bold leading-tight">Marta</p>
          <p className="text-[12px] text-white/85">en línea</p>
        </div>
        <Video className="size-5" aria-hidden />
        <Phone className="size-5" aria-hidden />
      </header>

      <div className="flex flex-1 flex-col gap-2 px-3 py-4">
        <p className="mx-auto rounded-lg bg-white/70 px-3 py-1 text-[12px] text-mute">Hoy</p>
        <div className={`${burbuja} self-end bg-[#dcf8c6]`}>mañana quedamos para la playa?</div>
        <div className={`${burbuja} self-start bg-white`}>sii, yo llevo el coche 🚗</div>

        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.6, type: "spring", damping: 20 }}
          className={`${burbuja} self-start bg-white p-1.5`}
        >
          <Link href="/invite/marta" className="block overflow-hidden rounded-xl bg-go-grad text-white">
            <div className="flex items-center gap-3 p-3">
              <span className="grid size-11 place-items-center rounded-full bg-go-yellow text-go">
                <Zap className="size-6" fill="currentColor" strokeWidth={0} />
              </span>
              <div>
                <p className="font-display text-[19px] font-bold italic leading-none">Únete a mi Crew</p>
                <p className="mt-1 text-[12.5px] text-white/85">DISA GO · Mi Energía DISA</p>
              </div>
            </div>
          </Link>
          <p className="px-1.5 pb-1 pt-2">
            Nos faltas tú para llegar a 3. Te dan un café de bienvenida ☕
          </p>
          <p className="px-1.5 text-[12.5px] text-disa underline">disa.es/go/crew/marta</p>
        </motion.div>
      </div>
    </div>
  );
}
