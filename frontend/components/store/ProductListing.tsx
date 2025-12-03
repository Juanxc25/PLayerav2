"use client";
import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, ChevronDown, ChevronUp, Check, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import { ProductCard } from "./ProductCard";

interface ProductListingProps {
  title: string;
  count: number;
  products: any[];
  categorySlug?: string;
}

// Componente de Filtro Acordeón
const FilterSection = ({ title, options }: { title: string, options: string[] }) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="border-t border-gray-200 py-5 first:border-t-0">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="flex justify-between items-center w-full text-left mb-2 group outline-none"
      >
        <span className="font-medium text-black text-[16px]">{title}</span>
        {isOpen ? <ChevronUp className="w-4 h-4 text-black" /> : <ChevronDown className="w-4 h-4 text-black" />}
      </button>
      
      {isOpen && (
        <div className="space-y-1.5 mt-2">
          {options.map((opt, i) => (
            <label key={i} className="flex items-center gap-3 cursor-pointer group py-1">
              <div className="relative flex items-center">
                <input type="checkbox" className="peer appearance-none w-5 h-5 border border-gray-300 rounded-[4px] checked:bg-black checked:border-black transition-colors" />
                <Check className="w-3.5 h-3.5 text-white absolute left-[3px] opacity-0 peer-checked:opacity-100 pointer-events-none" />
              </div>
              <span className="text-[16px] text-black group-hover:text-gray-600 transition-colors">{opt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProductListing = ({ title, count, products, categorySlug }: ProductListingProps) => {
  const [showFiltersDesktop, setShowFiltersDesktop] = useState(true);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false); // Estado para el menú móvil

  // Contenido de los filtros (reutilizable)
  const FiltersContent = () => (
    <div className="space-y-1">
       <div className="mb-8 space-y-3 text-[16px] font-medium border-b border-gray-200 pb-6">
          <p className="cursor-pointer hover:text-gray-600">Playeras y tops</p>
          <p className="cursor-pointer hover:text-gray-600">Shorts</p>
          <p className="cursor-pointer hover:text-gray-600">Sudaderas</p>
          <p className="cursor-pointer hover:text-gray-600">Accesorios</p>
       </div>
       <FilterSection title="Género" options={["Hombre", "Mujer", "Unisex"]} />
       <FilterSection title="Comprar por precio" options={["$500 - $1,500", "$1,500 - $2,500", "Más de $2,500"]} />
       <FilterSection title="Marca" options={["Nike", "Adidas", "Puma", "Castore", "Macron"]} />
       <FilterSection title="Talla" options={["S", "M", "L", "XL", "2XL"]} />
       <FilterSection title="Color" options={["Rojo", "Azul", "Blanco", "Negro", "Amarillo"]} />
    </div>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-black">
      {/* Navbar fijo */}
      <div className="fixed top-0 w-full z-50 bg-white border-b border-gray-100">
         <Navbar /> 
      </div>

      {/* --- MENÚ DE FILTROS MÓVIL (OVERLAY) --- */}
      {/* Esto imita el comportamiento de app nativa de Nike */}
      <div className={`fixed inset-0 z-[60] bg-white transform transition-transform duration-300 ease-in-out ${showFiltersMobile ? "translate-y-0" : "translate-y-full"} lg:hidden flex flex-col`}>
         
         {/* Cabecera del Móvil */}
         <div className="flex justify-between items-center p-6 border-b border-gray-100">
            <h2 className="text-xl font-medium">Filtros</h2>
            <button onClick={() => setShowFiltersMobile(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
               <X className="w-5 h-5" />
            </button>
         </div>

         {/* Cuerpo Scrolleable */}
         <div className="flex-1 overflow-y-auto p-6">
            <FiltersContent />
         </div>

         {/* Botón Aplicar */}
         <div className="p-6 border-t border-gray-100">
            <button 
              onClick={() => setShowFiltersMobile(false)}
              className="w-full bg-black text-white font-bold py-4 rounded-full text-base"
            >
              Ver {count} resultados
            </button>
         </div>
      </div>


      {/* Espaciado para el Navbar */}
      <div className="pt-20 md:pt-32 pb-20 px-4 md:px-12 max-w-[1920px] mx-auto">
        
        {/* 1. HEADER & TOOLBAR */}
        <div className="flex flex-col gap-4 mb-2 bg-white py-4 transition-all">
            
            {/* Título Principal */}
            <div className="flex items-center justify-between">
               <h1 className="text-xl md:text-2xl font-medium text-black tracking-tight uppercase">
                 {title} <span className="text-gray-500 font-normal text-lg ml-1">({count})</span>
               </h1>
            </div>

            {/* Toolbar: Filtros y Ordenar */}
            <div className="flex justify-between items-center overflow-x-auto scrollbar-hide gap-4">
               
               {/* BOTÓN FILTRAR (MÓVIL) - Abre el Overlay */}
               <button 
                 onClick={() => setShowFiltersMobile(true)}
                 className="lg:hidden flex items-center gap-2 text-sm font-medium border border-gray-300 px-4 py-2 rounded-full whitespace-nowrap"
               >
                 Filtrar <SlidersHorizontal className="w-4 h-4" />
               </button>

               {/* BOTÓN FILTRAR (DESKTOP) - Empuja el grid */}
               <button 
                 onClick={() => setShowFiltersDesktop(!showFiltersDesktop)}
                 className="hidden lg:flex items-center gap-2 text-[16px] font-medium hover:text-gray-600 transition-colors"
               >
                 {showFiltersDesktop ? "Ocultar filtros" : "Mostrar filtros"} 
                 <SlidersHorizontal className="w-4 h-4" />
               </button>

               {/* Ordenar (Visible en ambos) */}
               <div className="flex items-center gap-2 relative group ml-auto">
                  <span className="text-sm md:text-[16px] font-medium cursor-pointer flex items-center gap-1 whitespace-nowrap">
                    Ordenar por <ChevronDown className="w-4 h-4" />
                  </span>
                  {/* Dropdown */}
                  <div className="absolute right-0 top-8 w-40 bg-white border border-gray-100 shadow-lg rounded-lg p-2 hidden group-hover:block z-50">
                     <p className="p-2 hover:bg-gray-50 cursor-pointer text-sm">Destacados</p>
                     <p className="p-2 hover:bg-gray-50 cursor-pointer text-sm">Menor Precio</p>
                     <p className="p-2 hover:bg-gray-50 cursor-pointer text-sm">Mayor Precio</p>
                  </div>
               </div>
            </div>
        </div>

        {/* 2. GRID PRINCIPAL */}
        <div className="flex items-start gap-12 transition-all">
          
          {/* BARRA LATERAL (SOLO DESKTOP) */}
          <aside 
            className={`hidden lg:block flex-shrink-0 transition-all duration-500 ease-in-out overflow-hidden ${
              showFiltersDesktop ? "w-64 opacity-100" : "w-0 opacity-0"
            }`}
          >
             <div className="sticky top-28 h-[calc(100vh-120px)] overflow-y-auto pr-4 scrollbar-hide pb-20">
                <FiltersContent />
             </div>
          </aside>

          {/* LISTADO DE PRODUCTOS */}
          <div className="flex-1 transition-all duration-500">
             {products.length > 0 ? (
                // GRID RESPONSIVO: 
                // grid-cols-2 en móvil (¡Clave para el look Nike!)
                // lg:grid-cols-3 en desktop con filtros
                <div className={`grid gap-x-3 gap-y-8 md:gap-x-4 md:gap-y-10 transition-all duration-500 ${
                   showFiltersDesktop 
                     ? "grid-cols-2 lg:grid-cols-3" 
                     : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
                }`}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
             ) : (
                <div className="py-32 text-center w-full bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                   <h3 className="text-xl font-medium text-black mb-2">No se encontraron productos</h3>
                   <p className="text-gray-500">Intenta cambiar los filtros o busca otro equipo.</p>
                </div>
             )}
          </div>

        </div>
      </div>
    </div>
  );
};