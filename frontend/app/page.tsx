import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import ProductCarousel from '../components/ProductCarousel';
import FootballSlider from '../components/FootballSlider';
import Link from 'next/link'; // <--- IMPORTANTE: Importar Link

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* 1. Barra de Navegación */}
      <Navbar />

      {/* 2. Sección Principal (Carrusel de imágenes Hero) */}
      <Hero />
      
      {/* 4. SECCIÓN TENDENCIAS (Estilo Mosaico Fijo - 2 Columnas) */}
      <section className="py-24 px-6 border-t border-white/5">
        <div className="container mx-auto">
          
          {/* ENCABEZADO CENTRADO */}
          <div className="text-center mb-12">
             <h3 className="text-[#00d2d3] font-bold uppercase tracking-widest text-sm mb-2">Trending Now</h3>
             <h2 className="text-4xl md:text-5xl font-black uppercase italic text-white">Clásicos</h2>
          </div>

          {/* --- GRILLA DE 2 COLUMNAS --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             
             {/* Card 1: IZQUIERDA (Street Style) */}
             {/* AHORA ES UN LINK QUE LLEVA A LA COLECCIÓN */}
             <Link href="/collections/street-style" className="group relative w-full h-[600px] bg-[#1a1a1a] overflow-hidden cursor-pointer block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src="https://blob.postadeportes.com/images/2025/10/02/page-07682079-focus-0-0-1200-600.webp" 
                  alt="Street Style" 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" 
                />
                <div className="absolute bottom-8 w-full text-center">
                   <h4 className="text-3xl font-black uppercase tracking-tighter text-white drop-shadow-md">Street Style</h4>
                   <p className="text-gray-400 mt-2 font-medium">Del estadio a las calles.</p>
                </div>
             </Link>
             
             {/* Card 2: DERECHA (Retro Kits) */}
             {/* AHORA ES UN LINK QUE LLEVA A LA COLECCIÓN */}
             <Link href="/collections/retro-kits" className="group relative w-full h-[600px] bg-[#1a1a1a] overflow-hidden cursor-pointer block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src="https://www.soccerbible.com/media/152823/adi-retro-feds-6-min.jpg" 
                  alt="Retro / Vintage Kits" 
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" 
                />
                <div className="absolute bottom-8 w-full text-center">
                   <h4 className="text-3xl font-black uppercase tracking-tighter text-white drop-shadow-md">Retro Kits</h4>
                   <p className="text-gray-400 mt-2 font-medium">Volver al Pasado.</p>
                </div>
             </Link>

          </div>
        </div>
      </section>

      {/* 5. CARRUSEL DE PRODUCTOS (NFL) */}
      <ProductCarousel />

      {/* 6. SLIDER DE CLUBES (Futbol) */}
      <FootballSlider />

      {/* 7. Footer */}
      <footer className="border-t border-white/10 bg-black py-12 text-center">
        <p className="text-neutral-600 text-xs uppercase tracking-[0.2em]">© {new Date().getFullYear()} Jerseys Raw. Born in the streets.</p>
      </footer>
    </main>
  );
}