import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/context/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Botiquín del Pueblo | Gestión de Inventarios",
  description: "Sistema centralizado de control de suministros y lotes médicos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
        <Providers>
          <main className="flex-1">
            {children}
          </main>
          <footer className="p-6 text-center text-sm text-zinc-500">
            © 2026 Botiquín del Pueblo - Sistema de Gestión Médica
          </footer>
        </Providers>
      </body>
    </html>
  );
}