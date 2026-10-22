"use client";

import { useRouter } from "next/navigation";
import { GraduationCap, PlugZap, RotateCcw } from "lucide-react";
import { Boton, MarcaGo } from "@/components/ui";
import { useHistoria } from "@/components/StoryBar";
import { useGo, type MomentoId } from "@/lib/store";

export default function Fin() {
  const router = useRouter();
  const aplicar = useGo((s) => s.aplicarMomento);
  const { salir, empezar } = useHistoria();

  const ir = (m: MomentoId, ruta: string) => {
    salir();
    aplicar(m);
    router.push(ruta);
  };

  return (
    <div className="flex min-h-full flex-col bg-go-grad px-6 pb-8 pt-10 text-white">
      <MarcaGo className="text-go-yellow" />
      <h1 className="mt-10 font-display text-[40px] font-extrabold italic leading-[0.95]">
        No queremos gamificar echar más gasolina.
      </h1>
      <p className="mt-3 font-display text-[40px] font-extrabold italic leading-[0.95] text-go-yellow">
        Queremos gamificar elegir DISA.
      </p>

      <div className="mt-auto space-y-3 pt-10">
        <Boton onClick={() => ir("dia-0", "/inicio")}>Explorar la app</Boton>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => ir("alex", "/estacion")}
            className="flex flex-col items-start gap-1 rounded-2xl bg-white/12 p-4 text-left"
          >
            <PlugZap className="size-5 text-go-yellow" />
            <span className="font-bold">Álex, 22</span>
            <span className="text-[12.5px] text-white/80">Entra por la recarga</span>
          </button>
          <button
            onClick={() => ir("nayra", "/rookie")}
            className="flex flex-col items-start gap-1 rounded-2xl bg-white/12 p-4 text-left"
          >
            <GraduationCap className="size-5 text-go-yellow" />
            <span className="font-bold">Nayra, 17</span>
            <span className="text-[12.5px] text-white/80">Sin carné, luego Rookie</span>
          </button>
        </div>
        <button onClick={empezar} className="flex w-full items-center justify-center gap-2 py-3 text-[14px] text-white/85">
          <RotateCcw className="size-4" /> Ver la historia otra vez
        </button>
      </div>
    </div>
  );
}
