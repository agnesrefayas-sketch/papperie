import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MiniCartDrawer } from "@/components/MiniCartDrawer";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Paperie | Stationery & Art Shop Berbasis Tema",
  description:
    "Toko alat tulis, notebook, stiker, washi tape, dan bundle journaling terkurasi berdasarkan tema visual dan suasana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmMono.variable}`}
    >
      <body className="min-h-dvh flex flex-col bg-[#FAF7F2] text-[#231F1D] antialiased">
        <StoreProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[6px] focus:bg-[#A93B2A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Lewati ke konten utama
          </a>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <MiniCartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
