"use client";

import { useRouter } from "next/navigation";
import { WifiOff } from "lucide-react";
import { Barra } from "@/components/ui";
import { useGo } from "@/lib/store";

/** Plan B: sin cobertura o sin lectura de matrícula, el surtidor se elige en un toque. */
export default function ElegirSurtidor() {
  const actual = useGo((s) => s.surtidor);
  const setSurtidor = useGo((s) => s.setSurtidor);
  const router = useRouter();

  return (
    <div className="min-h-full bg-white">
      <Barra titulo="Elige tu surtidor" atras="/estacion" />
      <div className="p-5">
        <p className="flex items-start gap-2 rounded-2xl bg-paper p-4 text-[14px] text-mute">
          <WifiOff className="mt-0.5 size-4 shrink-0" />
          ¿Sin cobertura o no hemos leído la matrícula? Toca el número que ves en el surtidor.
        </p>
        <div className="mt-5 grid grid-cols-4 gap-3">
          {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => {
                setSurtidor(n);
                router.push("/estacion");
              }}
              aria-pressed={n === actual}
              className={`aspect-square rounded-2xl font-display text-[34px] font-extrabold italic ${
                n === actual ? "bg-disa text-white" : "bg-paper text-disa"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
