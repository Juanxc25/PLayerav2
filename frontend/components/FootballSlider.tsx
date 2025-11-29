"use client";
import React, { useRef, useEffect } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";

// --- DATOS ORIGINALES ---
const TEAMS_DATA = [
  { 
    id: 101, 
    team: "Real Madrid", 
    description: "Los Reyes de Europa", 
    img: "https://4kwallpapers.com/images/walls/thumbs_3t/15503.jpg", 
    color: "bg-white text-black" 
  },
  { 
    id: 102, 
    team: "FC Barcelona", 
    description: "Més que un club", 
    img: "https://wallpapers-clan.com/wp-content/uploads/2025/02/fc-barcelona-logo-3d-texture-desktop-wallpaper-preview.jpg", 
    color: "bg-[#004d98] text-white" 
  },
  { 
    id: 103, 
    team: "Manchester City", 
    description: "Blue Moon Rising", 
    img: "https://i2-prod.manchestereveningnews.co.uk/incoming/article20844336.ece/ALTERNATES/s1200c/0_The-Manchester-City-Club-Badge.jpg", 
    color: "bg-[#6CABDD] text-white" 
  },
  { 
    id: 104, 
    team: "Manchester United", 
    description: "Red Devils", 
    img: "https://static01.nyt.com/athletic/uploads/wp/2021/03/17192805/2g6bbIexderN_F893OB01YT0P_1440x960.jpg?width=1200&height=1200&fit=cover", 
    color: "bg-[#DA291C] text-white" 
  },
  { 
    id: 105, 
    team: "Selección Mexicana", 
    description: "Orgullo Azteca", 
    img: "https://media.gq.com.mx/photos/6319efc814fa491dffbfbd3f/master/w_1600%2Cc_limit/ADIDAS-seleccion-jersey-2022.jpg", 
    color: "bg-[#006847] text-white" 
  },
  { 
    id: 106, 
    team: "Selección Brasileña", 
    description: "Virgu Macaco", 
    img: "https://www.shutterstock.com/image-photo/paulo-brazil-august-20-2022-600nw-2203975889.jpg", 
    color: "bg-[#FFDC02] text-black" 
  },
  { 
    id: 107, 
    team: "Deportivo Guadalajara", 
    description: "Chivas Rayadas", 
    img: "https://www.score.com.mx/web/image/product.image/21280/image_1024/Jersey%20Chivas%202024-25%20Local%20para%20hombre?unique=c0d6b71", 
    color: "bg-[#E31D2B] text-white" 
  },
];

// --- TRIPLICAMOS LA LISTA PARA CREAR EL BUCLE ---
// Usamos spread (...) 3 veces. Esto crea: [CopiaIzquierda, ORIGINAL, CopiaDerecha]
const INFINITE_TEAMS = [...TEAMS_DATA, ...TEAMS_DATA, ...TEAMS_DATA];

const FootballSlider = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- 1. POSICIONAMIENTO INICIAL ---
  // Al cargar la página, colocamos el scroll justo en el MEDIO (en la lista Original)
  // Así el usuario puede ir a la izquierda o derecha desde el principio.
  useEffect(() => {
    if (scrollRef.current) {
      const scrollWidth = scrollRef.current.scrollWidth;
      const oneSetWidth = scrollWidth / 3;
      scrollRef.current.scrollLeft = oneSetWidth;
    }
  }, []);

  // --- 2. LÓGICA DE TELETRANSPORTACIÓN (LOOP) ---
  const handleScroll = () => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const scrollWidth = container.scrollWidth;
      const oneSetWidth = scrollWidth / 3; // Ancho de una sola lista completa
      
      // Si scrolleamos muy a la DERECHA (llegamos al set 3)
      if (container.scrollLeft >= oneSetWidth * 2) {
        // Nos teletransportamos al set 2 (mismo punto visual, pero atrás)
        container.scrollLeft -= oneSetWidth;
      } 
      // Si scrolleamos muy a la IZQUIERDA (llegamos al set 1)
      else if (container.scrollLeft <= 50) { // Usamos 50px de margen
        // Nos teletransportamos al set 2
        container.scrollLeft += oneSetWidth;
      }
    }
  };

  // --- 3. MOVIMIENTO MANUAL ---
  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 550; 
      scrollRef.current.scrollBy({ 
        left: direction === 'left' ? -scrollAmount : scrollAmount, 
        behavior: 'smooth' 
      });
    }
  };

  return (
    <section className="py-24 bg-[#0b0b0c] text-white border-t border-white/5 overflow-hidden">
       <div className="container mx-auto px-6">
          
          {/* CABECERA */}
          <div className="flex items-end justify-between mb-10">
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <h3 className="text-[#00d2d3] font-bold uppercase tracking-[0.3em] text-sm mb-3">Solo lo mejor</h3>
                <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">Clubes de Leyenda</h2>
             </div>
             
             {/* BOTONES */}
             <div className="flex gap-2">
                <button onClick={() => scroll('left')} className="p-3 rounded-full border border-white/20 hover:bg-white hover:text-black transition-colors z-10 relative">
                   <ChevronLeft className="w-6 h-6" />
                </button>
                <button onClick={() => scroll('right')} className="p-3 rounded-full border border-white/20 hover:bg-white hover:text-black transition-colors z-10 relative">
                   <ChevronRight className="w-6 h-6" />
                </button>
             </div>
          </div>

          {/* SLIDER INFINITO */}
          {/* Agregamos el evento onScroll={handleScroll} para detectar cuando teletransportar */}
          <div 
             ref={scrollRef} 
             onScroll={handleScroll}
             className="flex gap-4 overflow-x-auto pb-8 scrollbar-hide"
             style={{ 
               scrollbarWidth: 'none', 
               msOverflowStyle: 'none',
               scrollSnapType: 'x mandatory' // Snap opcional, a veces interfiere con el loop suave, pero ayuda a centrar
             }}
          >
             {/* Renderizamos la lista triplicada. Usamos index en la key para evitar errores de duplicados */}
             {INFINITE_TEAMS.map((item, index) => (
                <div key={item.id} className="min-w-[85vw] md:min-w-[600px] h-[400px] md:h-[500px] snap-center group relative overflow-hidden cursor-pointer rounded-sm border border-white/5">
                   
                   {/* IMAGEN */}
                   <img 
                     src={item.img} 
                     alt={item.team} 
                     className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-60 group-hover:opacity-100" 
                   />
                   
                   {/* OVERLAY */}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-90" />

                   {/* CONTENIDO */}
                   <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full">
                      <div className="flex items-center gap-3 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-4 group-hover:translate-y-0">
                         <span className={`text-[10px] font-black uppercase px-2 py-1 tracking-wider ${item.color}`}>
                           Oficial
                         </span>
                         <Star className="w-4 h-4 text-[#00d2d3] fill-current" />
                      </div>
                      <h3 className="text-4xl md:text-5xl font-black uppercase italic leading-none mb-2 text-white">
                        {item.team}
                      </h3>
                      <p className="text-gray-300 font-medium text-lg tracking-wide mb-6">
                        {item.description}
                      </p>
                      
                      <div className="flex items-center gap-2 text-[#00d2d3] font-bold uppercase tracking-widest text-sm group-hover:text-white transition-colors">
                         Ver Colección <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
                      </div>
                   </div>
                </div>
             ))}
          </div>

          <div className="mt-8 text-center">
             <button className="text-sm font-bold uppercase underline decoration-[#00d2d3] hover:text-[#00d2d3] transition-colors">
                Ver todos los equipos
             </button>
          </div>
       </div>
    </section>
  )
}

export default FootballSlider;