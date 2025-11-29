"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, User, Search, Menu } from "lucide-react";

// --- MENSAJES DEL CARRUSEL ---
const ANNOUNCEMENTS = [
  "ENVÍOS GRATIS a partir de $999 MXN",
  "AUTENTICIDAD GARANTIZADA • CALIDAD PREMIUM",
  "10% DE DESCUENTO EN TU PRIMERA COMPRA",
  "PAGO SEGURO • ENCRIPTACIÓN SSL",
];

const Navbar = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);

  // 1. LÓGICA DEL CARRUSEL DE TEXTO
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  // 2. LÓGICA DE SCROLL (Para ocultar la barra gris)
  useEffect(() => {
    const handleScroll = () => {
      // Si bajamos más de 10px, activamos el estado "scrolled"
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    // HEADER PRINCIPAL
    // Usamos 'transition-transform' para que se mueva suavemente.
    // Cuando isScrolled es true, subimos el header lo suficiente (-translate-y-[...]) para esconder la barra gris.
    <header 
      className={`fixed top-0 w-full z-50 flex flex-col transition-transform duration-300 ease-in-out ${
        isScrolled ? "-translate-y-[34px] md:-translate-y-[38px]" : "translate-y-0"
      }`}
    >
      
      {/* 1. BARRA DE ANUNCIOS (Esta es la que se esconderá al subir) */}
      {/* Altura aproximada: 34px en móvil, 38px en desktop */}
      <div className="bg-gray-200 text-black text-[10px] md:text-xs font-bold py-2.5 px-4 tracking-widest border-b border-black/5 relative z-50 h-[34px] md:h-[38px]">
        <div className="container mx-auto flex justify-center md:justify-between items-center h-full">
           
           {/* TEXTO CAMBIANTE */}
           <div className="flex-1 text-center transition-all duration-500 ease-in-out pl-8 md:pl-19">
             <span className="animate-in fade-in slide-in-from-bottom-2 duration-500 key={currentIndex}">
               {ANNOUNCEMENTS[currentIndex]}
             </span>
           </div>

           {/* ENLACES DERECHA */}
           <div className="hidden md:flex gap-6 text-gray-600 text-[10px] absolute right-6">
              <span className="cursor-pointer hover:text-black transition-colors">AYUDA</span>
              <span className="cursor-pointer hover:text-black transition-colors">RASTREA TU ORDEN</span>
           </div>
        </div>
      </div>

      {/* 2. NAVBAR PRINCIPAL (Esta se quedará visible) */}
      <div className="w-full bg-[#0b0b0c]/95 backdrop-blur-md border-b border-white/10 h-16 md:h-20 shadow-lg">
        <div className="container mx-auto px-6 h-full flex items-center justify-between">
          
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-1 group">
            <span className="text-2xl font-black italic tracking-tighter text-white group-hover:text-gray-200 transition-colors">JERSEYS</span>
            <span className="text-2xl font-black italic tracking-tighter text-[#00d2d3]">RAW</span>
          </Link>

          {/* MENÚ */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/categoria/hombres" className="text-sm font-bold uppercase tracking-widest text-white hover:text-[#00d2d3] transition-colors">Hombres</Link>
            <Link href="/categoria/mujeres" className="text-sm font-bold uppercase tracking-widest text-white hover:text-[#00d2d3] transition-colors">Mujeres</Link>
            <Link href="/categoria/ninos" className="text-sm font-bold uppercase tracking-widest text-white hover:text-[#00d2d3] transition-colors">Niños</Link>
            <Link href="/categoria/outlet" className="text-sm font-bold uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors">Outlet</Link>
          </nav>

          {/* ÍCONOS */}
          <div className="flex items-center gap-6 text-white">
            <button className="hover:text-[#00d2d3] transition-colors"><Search className="w-5 h-5" /></button>
            <button className="hover:text-[#00d2d3] transition-colors"><User className="w-5 h-5" /></button>
            <div className="relative cursor-pointer hover:text-[#00d2d3] transition-colors">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-2 -right-2 bg-[#00d2d3] text-[#0b0b0c] text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">0</span>
            </div>
            <button className="md:hidden"><Menu className="w-6 h-6" /></button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;