"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Plus, Star, Zap } from "lucide-react";

const activa = (path: string, href: string) => path === href || path.startsWith(href + "/");

export default function BottomNav() {
  const path = usePathname();
  const item = (href: string, label: string, icono: React.ReactNode, extra = "") => (
    <Link
      href={href}
      className={`flex flex-1 flex-col items-center gap-0.5 pt-2 text-[12px] ${
        activa(path, href) ? "text-disa font-medium" : "text-mute"
      } ${extra}`}
      aria-current={activa(path, href) ? "page" : undefined}
    >
      {icono}
      {label}
    </Link>
  );

  return (
    <nav className="relative z-30 flex h-[68px] shrink-0 items-start border-t border-line bg-[#f7f7f7] pb-1">
      {item(
        "/inicio",
        "Inicio",
        <Image
          src="/brand/colibri.png"
          alt=""
          width={30}
          height={18}
          className={activa(path, "/inicio") ? "" : "opacity-45 grayscale"}
        />,
      )}
      {item(
        "/ofertas",
        "Ofertas",
        <span className="relative">
          <Star className="size-6" />
          <span className="absolute -right-2.5 -top-1.5 grid size-[18px] place-items-center rounded-full bg-disa text-[10px] font-bold text-white">
            2
          </span>
        </span>,
      )}
      <div className="flex flex-1 flex-col items-center">
        <Link
          href="/acciones"
          aria-label="Acciones"
          className="-mt-6 grid size-14 place-items-center rounded-full bg-disa text-white shadow-lg ring-4 ring-[#f7f7f7]"
        >
          <Plus className="size-7" />
        </Link>
        <span className={`text-[12px] ${activa(path, "/acciones") ? "text-disa font-medium" : "text-mute"}`}>
          Acciones
        </span>
      </div>
      {item(
        "/go",
        "DISA GO",
        <span
          className={`grid size-6 place-items-center rounded-full ${
            activa(path, "/go") ? "bg-go text-go-yellow" : "bg-go/85 text-white"
          }`}
        >
          <Zap className="size-3.5" fill="currentColor" strokeWidth={0} />
        </span>,
      )}
      {item("/mapa", "Mapa", <MapPin className="size-6" />)}
    </nav>
  );
}
