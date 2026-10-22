import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Roboto } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "DISA GO · Mi Energía DISA",
  description:
    "Prototipo de DISA GO: batería semanal, Crew, racha y recompensas dentro de la app Mi Energía DISA. Hackathon Talento Canario.",
  icons: { icon: "/brand/colibri.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#005ba9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${roboto.variable} ${barlow.variable} antialiased`}>
      <body className="font-sans">
        {/* Toda la app es de cliente (estado en el navegador): se pinta tras hidratar */}
        <Suspense fallback={<div className="min-h-dvh bg-white" />}>
          <Shell>{children}</Shell>
        </Suspense>
      </body>
    </html>
  );
}
