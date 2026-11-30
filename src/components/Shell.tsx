"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useGo } from "@/lib/store";
import BottomNav from "./BottomNav";
import StoryBar from "./StoryBar";
import DemoPanel from "./DemoPanel";
import AvisoBateria from "./AvisoBateria";

const CON_NAV = ["/inicio", "/ofertas", "/acciones", "/go", "/mapa", "/perfil"];

/**
 * Marco de la app. En móvil ocupa toda la pantalla; en escritorio se ve
 * dentro de un móvil para proyectarla en la presentación.
 */
export default function Shell({ children }: { children: ReactNode }) {
  const [listo, setListo] = useState(false);
  const path = usePathname();
  const scroll = useRef<HTMLElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    Promise.resolve(useGo.persist.rehydrate()).finally(() => {
      if (q.has("clean")) useGo.getState().setClean(q.get("clean") !== "0");
      setListo(true);
    });
  }, []);

  useEffect(() => {
    scroll.current?.scrollTo(0, 0);
  }, [path]);

  // El panel de DISA es una pantalla de escritorio: sin marco de móvil
  if (path === "/panel" || path.startsWith("/panel/")) return <>{children}</>;

  const conNav = CON_NAV.some((r) => path === r || path.startsWith(r + "/"));

  return (
    <div className="flex min-h-dvh justify-center md:items-center md:py-8">
      <div className="relative flex h-dvh w-full max-w-[480px] [transform:translateZ(0)] flex-col overflow-hidden bg-white md:h-[860px] md:max-h-[calc(100dvh-4rem)] md:w-[400px] md:rounded-[54px] md:border-[12px] md:border-[#151a22] md:shadow-[0_40px_80px_-20px_rgba(10,37,67,.45)]">
        {listo ? (
          <>
            <StoryBar />
            <main ref={scroll} className="app-scroll relative flex-1 overflow-y-auto">
              {children}
            </main>
            {conNav && <BottomNav />}
            <AvisoBateria />
            <DemoPanel conNav={conNav} />
          </>
        ) : (
          <div className="grid flex-1 place-items-center bg-white" aria-busy="true" />
        )}
      </div>
    </div>
  );
}
