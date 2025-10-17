export const metadata = {
  title: "Playeras MX",
  description: "Tienda de playeras – catálogo y ventas",
};
import "./globals.css";
import Link from "next/link";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-white/10 bg-black/30 backdrop-blur sticky top-0 z-50">
          <div className="container flex items-center justify-between py-4">
            <Link href="/" className="text-lg font-semibold tracking-wide">
              Playeras<span className="text-teal-300">MX</span>
            </Link>
            <nav className="flex items-center gap-6 text-sm text-white/80">
              <Link href="/categoria/todos">Catálogo</Link>
              <Link href="/admin" className="opacity-80 hover:opacity-100">Admin</Link>
              <Link href="#" className="rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/5">Carrito</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-white/10 text-sm text-white/60">
          <div className="container py-6 flex items-center justify-between">
            <p>© {new Date().getFullYear()} PlayerasMX</p>
            <p>
              Hecho con Next.js + Tailwind
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
