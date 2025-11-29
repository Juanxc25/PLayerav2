// 1. IMPORTAR LOS ESTILOS (¡Vital para que se vea oscuro!)
import "../styles/globals.css"; 
import { Inter } from "next/font/google";

// Configuración de la fuente (le da el toque profesional)
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Jerseys Raw",
  description: "Official Gear",
};

// 2. ESTRUCTURA BÁSICA (HTML y BODY)
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      {/* Aquí aplicamos la fuente y el fondo negro base a toda la app */}
      <body className={`${inter.className} bg-[#0b0b0c] text-white`}>
        {children}
      </body>
    </html>
  );
}