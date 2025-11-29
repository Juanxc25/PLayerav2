"use client"; // <--- IMPORTANTE: Agrega esto al principio porque usaremos interactividad
import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

// 1. LISTA DE IMÁGENES (Puedes cambiar estas URLs por las tuyas)
const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=2830&auto=format&fit=crop", // Balón oscuro (La que tenías)
  "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?q=80&w=2940&auto=format&fit=crop", // Estadio iluminado
  "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=2670&auto=format&fit=crop", // Jugador con balón
  "https://images.unsplash.com/photo-1522778119026-d647f0565c6a?q=80&w=2940&auto=format&fit=crop",
  "https://brand.assets.adidas.com/image/upload/f_auto,q_auto:best,fl_lossy/if_w_gt_1920,w_1920/6506886_FT_FOOTBALL_CLUB_AMERICA_THIRD_NOV_18_ONSITE_HERO_BANNER_D_2880x1280_CELTRA_f410798451.jpg"  // Estilo urbano
];

const Hero = () => {
  // 2. ESTADO: Controla qué imagen se ve actualmente (Empieza en la 0)
  const [currentImage, setCurrentImage] = useState(0);

  // 3. TEMPORIZADOR: Cambia la imagen cada 5000ms (5 segundos)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);

    // Limpieza: detiene el reloj si el usuario sale de la página
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-[#0b0b0c]">
      
      {/* --- CARRUSEL DE FONDO --- */}
      <div className="absolute inset-0 w-full h-full">
        {HERO_IMAGES.map((img, index) => (
          <div key={index} className="absolute inset-0 w-full h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={img} 
              alt={`Slide ${index}`} 
              className={`
                w-full h-full object-cover transition-all duration-1000 ease-in-out
                ${index === currentImage ? "opacity-50 scale-105" : "opacity-0 scale-100"}
              `}
            />
          </div>
        ))}
        
        {/* Gradientes fijos (siempre encima de las imágenes) */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c] via-transparent to-black/60 z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0c]/80 via-transparent to-[#0b0b0c]/80 z-10" />
      </div>

      {/* --- CONTENIDO (Texto y Botones) --- */}
      <div className="relative z-20 text-center max-w-5xl px-4 mt-16 animate-in fade-in zoom-in duration-1000">
        <h2 className="text-[#00d2d3] font-bold tracking-[0.3em] uppercase mb-6 text-xs md:text-sm drop-shadow-md">
          Est. 2025 • Official Gear
        </h2>
        
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white tracking-tighter uppercase mb-6 leading-[0.9] drop-shadow-2xl">
          Jerseys <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500">Raw</span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto font-light leading-relaxed drop-shadow-lg">
          La colección definitiva de indumentaria oficial. <br className="hidden md:block"/>
          Calidad profesional para quienes viven el juego dentro y fuera de la cancha.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
          <button className="group w-full sm:w-auto px-10 py-4 bg-white text-black font-black uppercase tracking-widest hover:bg-[#00d2d3] transition-all duration-300 transform hover:-translate-y-1 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(0,210,211,0.6)] flex items-center justify-center gap-2">
            Ver Catálogo <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="w-full sm:w-auto px-10 py-4 border border-white/30 text-white font-black uppercase tracking-widest hover:bg-white/10 transition-all backdrop-blur-sm transform hover:-translate-y-1">
            Más Vendidos
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;