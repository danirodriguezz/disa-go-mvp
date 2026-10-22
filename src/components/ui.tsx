"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { Bell, ChevronLeft, UserCog, Zap } from "lucide-react";
import { usePersona } from "@/lib/store";

type Tono = "sun" | "go" | "disa" | "outline" | "ghost-light";

const TONOS: Record<Tono, string> = {
  sun: "bg-sun text-disa-ink hover:brightness-95",
  go: "bg-go text-white hover:bg-go-2",
  disa: "bg-disa text-white hover:bg-disa-dark",
  outline: "border-2 border-disa text-disa bg-white hover:bg-disa/5",
  "ghost-light": "text-white/80 hover:text-white underline underline-offset-4",
};

const base =
  "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[15px] font-bold transition active:scale-[.98] disabled:pointer-events-none disabled:border-transparent disabled:bg-[#c3d3e3] disabled:text-white";

export function Boton({ tono = "sun", className = "", ...p }: ComponentProps<"button"> & { tono?: Tono }) {
  return <button className={`${base} ${TONOS[tono]} ${className}`} {...p} />;
}

export function BotonLink({
  tono = "sun",
  className = "",
  ...p
}: ComponentProps<typeof Link> & { tono?: Tono }) {
  return <Link className={`${base} ${TONOS[tono]} ${className}`} {...p} />;
}

/** Cabecera del Inicio, como en la app real. */
export function CabeceraHola() {
  const persona = usePersona();
  return (
    <header className="bg-disa px-6 pb-14 pt-6 text-white">
      <div className="flex items-start justify-between">
        <p className="text-[26px] leading-[1.1]">
          ¡Hola,
          <br />
          <span className="font-black">{persona.nombre}!</span>
        </p>
        <div className="flex items-center gap-5 pt-1">
          <Bell aria-label="Notificaciones" className="size-7" />
          <Link href="/perfil/privacidad" aria-label="Privacidad y datos">
            <UserCog className="size-7" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Barra superior de pantallas interiores. */
export function Barra({
  titulo,
  tono = "disa",
  atras,
  derecha,
}: {
  titulo: ReactNode;
  tono?: "disa" | "go" | "claro";
  atras?: string | true;
  derecha?: ReactNode;
}) {
  const router = useRouter();
  const color =
    tono === "go" ? "bg-go text-white" : tono === "disa" ? "bg-disa text-white" : "bg-white text-disa-ink";
  return (
    <header className={`${color} sticky top-0 z-20 flex h-14 items-center gap-2 px-3`}>
      {atras ? (
        typeof atras === "string" ? (
          <Link href={atras} aria-label="Volver" className="grid size-10 place-items-center rounded-full">
            <ChevronLeft className="size-6" />
          </Link>
        ) : (
          <button onClick={() => router.back()} aria-label="Volver" className="grid size-10 place-items-center rounded-full">
            <ChevronLeft className="size-6" />
          </button>
        )
      ) : (
        <span className="w-2" />
      )}
      <h1 className="flex-1 truncate text-[17px] font-bold">{titulo}</h1>
      {derecha}
    </header>
  );
}

export function MarcaGo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-display text-[22px] font-extrabold italic leading-none tracking-tight ${className}`}>
      <span className="grid size-6 place-items-center rounded-full bg-go-yellow text-go">
        <Zap className="size-3.5" strokeWidth={3} fill="currentColor" />
      </span>
      DISA GO
    </span>
  );
}

export function TituloSeccion({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-[22px] font-bold tracking-tight text-disa-ink ${className}`}>{children}</h2>;
}

export function Inicial({ nombre, color, size = 40 }: { nombre: string; color: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-bold text-white"
      style={{ background: color, width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden
    >
      {nombre[0]}
    </span>
  );
}
