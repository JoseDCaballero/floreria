import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Florería · Arma tu ramo",
  description: "Juego para armar ramos de flores: rosas, jazmines, claveles, margaritas y más.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>
        <header className="cabecera">
          <Link href="/" className="marca">
            <span aria-hidden>💐</span> Florería
          </Link>
          <nav>
            <Link href="/">Armar ramo</Link>
            <Link href="/galeria">Galería</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="pie">Hecho con flores de código · Todos los ramos se guardan en SQLite</footer>
      </body>
    </html>
  );
}
