"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MOMENTOS_IDS, useGo, type MomentoId } from "@/lib/store";

const RUTA: Record<MomentoId, string> = {
  inicio: "/whatsapp",
  "dia-0": "/inicio",
  "dia-2": "/estacion",
  "semana-2": "/go/crew",
  "semana-4": "/go/racha",
  "semana-5": "/estacion/pago",
  "ano-1": "/go/mi-ano",
  nayra: "/rookie",
  alex: "/estacion",
};

/**
 * Enlaces directos para el vídeo y la presentación:
 *   /demo/dia-2?clean=1                → estación detectada, sin panel de demo
 *   /demo/semana-5?ir=/go&clean=1     → cualquier pantalla en ese momento
 */
export default function Demo() {
  const { momento } = useParams<{ momento: string }>();
  const router = useRouter();

  useEffect(() => {
    const id = (MOMENTOS_IDS as string[]).includes(momento) ? (momento as MomentoId) : "dia-0";
    const q = new URLSearchParams(window.location.search);
    const s = useGo.getState();
    s.setStory({ activo: false });
    s.aplicarMomento(id);
    if (q.has("clean")) s.setClean(q.get("clean") !== "0");
    const ir = q.get("ir");
    router.replace(ir && ir.startsWith("/") ? ir : RUTA[id]);
  }, [momento, router]);

  return null;
}
