"use client";
import React, { useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import Link from "next/link"; // <--- Importamos Link

// --- DATOS ORIGINALES CON SLUGS ---
const PRODUCTS = [
 {
    id: 1,
    name: "Kansas City Chiefs",
    slug: "kansas-city-chiefs", // <--- Slug para la URL
    category: "Patrick Mahomes • Limited",
    img: "https://i.pinimg.com/474x/35/67/31/356731ae8f4d9e5702c2bdf8932e7d5a.jpg",
    tag: "Más vendido"
  },
  {
    id: 2,
    name: "Buffalo Bills",
    slug: "buffalo-bills",
    category: "Josh Allen • Limited",
    img: "https://selfsigns.com/cdn/shop/files/Buffalo-Bills-3_f445b70f-f32c-44df-945c-965398334fcc.jpg?v=1684786644&width=1445",
    tag: "Nuevo"
  },
  {
    id: 3,
    name: "Baltimore Ravens",
    slug: "baltimore-ravens",
    category: "Game Jersey • Black",
    img: "https://www.skinit.com/cdn/shop/products/NFLBWHX3_4fc525a8-af79-4992-9d47-5c970ae54121_300x.jpg?v=1682911160",
    tag: null
  },
  {
    id: 4,
    name: "Dallas Cowboys",
    slug: "dallas-cowboys",
    category: "Micah Parsons • Elite",
    img: "https://www.skinit.com/cdn/shop/products/NFLBWHX9_56d25e99-b3e9-4808-896f-cd4734e06c5f_300x.jpg",
    tag: null
  },
  {
    id: 5,
    name: "Indianapolis Colts",
    slug: "indianapolis-colts",
    category: "Jonathan Taylor • Limited",
    img: "https://i.etsystatic.com/20286712/r/il/50a06c/5172366639/il_fullxfull.5172366639_oazp.jpg",
    tag: null
  },
  {
    id: 6,
    name: "Los Angeles Rams",
    slug: "los-angeles-rams",
    category: "Feel the Power",
    img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAt92BN1IhwPT4AjOQwlFekGQTNfP5-tFOfQ&s",
    tag: "Trending"
  },
  {
    id: 7,
    name: "Miami Dolphins",
    slug: "miami-dolphins",
    category: "Tyreek Hill • Aqua",
    img: "https://pbs.twimg.com/media/Gw0HSTLbEAAVb_T.png",
    tag: null
  }
];


// --- TRIPLICAMOS LA LISTA (Lógica Infinita) ---
const INFINITE_PRODUCTS = [...PRODUCTS, ...PRODUCTS, ...PRODUCTS];

const ProductCarousel = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. CENTRAR AL INICIO
  useEffect(() => {
    if (scrollRef.current) {
      const scrollWidth = scrollRef.current.scrollWidth;
      const oneSetWidth = scrollWidth / 3;
      scrollRef.current.scrollLeft = oneSetWidth;
    }
  }, []);

  // 2. LÓGICA DE BUCLE
  const handleScroll = () => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const scrollWidth = container.scrollWidth;
      const oneSetWidth = scrollWidth / 3;
      
      if (container.scrollLeft >= oneSetWidth * 2) {
        container.scrollLeft -= oneSetWidth;
      } 
      else if (container.scrollLeft <= 50) { 
        container.scrollLeft += oneSetWidth;
      }
    }
  };

  // 3. MOVIMIENTO MANUAL
  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 350; // Ajustado para scroll más amplio
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="py-10 bg-[#0b0b0c] text-white overflow-hidden border-t border-white/5">
      <div className="container mx-auto px-6">
        
        {/* CABECERA */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h3 className="text-[#00d2d3] font-bold uppercase tracking-widest text-xs mb-1">Apoya a tu favorito</h3>
            <h2 className="text-2xl md:text-3xl font-black uppercase italic">Our NFL Collection</h2>
          </div>
          
          {/* BOTONES */}
          <div className="flex gap-2">
            <button onClick={() => scroll('left')} className="p-2 rounded-full border border-white/20 hover:bg-white hover:text-black transition-colors z-10 relative">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => scroll('right')} className="p-2 rounded-full border border-white/20 hover:bg-white hover:text-black transition-colors z-10 relative">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* LISTA INFINITA */}
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex flex-row gap-4 overflow-x-auto pb-4 scrollbar-hide flex-nowrap"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {INFINITE_PRODUCTS.map((product, index) => (
            // --- AHORA ES UN LINK ---
            <Link 
              href={`/teams/${product.slug}`} // Redirige a la página dinámica del equipo
              key={`${product.id}-${index}`} 
              className="w-80 flex-shrink-0 snap-center group cursor-pointer bg-[#121212] border border-white/10 rounded-lg overflow-hidden hover:border-[#00d2d3]/50 transition-colors block"
            >
              
              {/* IMAGEN: h-80 (320px) para mantener proporción cuadrada grande */}
              <div className="relative h-80 w-full bg-[#1a1a1a] flex items-center justify-center overflow-hidden">
                <img 
                  src={product.img} 
                  alt={product.name}
                  // padding ajustado a p-6 para que se vea grande pero con aire
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 p-6 drop-shadow-xl"
                />
                
                {/* TAG */}
                {product.tag && (
                  <div className="absolute top-2 left-2 bg-[#00d2d3] text-black text-[9px] font-bold uppercase px-2 py-0.5 tracking-wider z-10 rounded-sm">
                    {product.tag}
                  </div>
                )}

                {/* LIKE (Este botón no navegará si se hace clic, por ahora es visual) */}
                <button className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-md rounded-full text-white shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#00d2d3] hover:text-black z-10">
                  <Heart className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* INFO */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                   <h3 className="font-bold text-lg leading-tight text-white group-hover:text-[#00d2d3] transition-colors line-clamp-1">
                     {product.name}
                   </h3>
                </div>
                <p className="text-gray-500 text-sm mb-2 truncate">{product.category}</p>
                {/* Asumiendo que price no estaba en el objeto original, si lo tienes, descomenta: */}
                {/* {product.price && (
                  <span className="font-bold text-base block text-[#00d2d3]">{product.price}</span>
                )} */}
              </div>
            </Link>
          ))}
        </div>
        
      </div>
    </section>
  );
};

export default ProductCarousel;