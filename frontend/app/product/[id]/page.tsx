"use client";
import { useState, useEffect } from "react";
import { ArrowLeft, Heart, Share2, Star, Truck, ShieldCheck, Ruler } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar"; // Asegúrate de que la ruta sea correcta

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");

  // Tallas simuladas (luego vendrán de la BD)
  const SIZES = ["S", "M", "L", "XL", "2XL"];

  useEffect(() => {
    // Pedimos los datos del producto específico al backend
    fetch(`http://localhost:4000/api/v1/products/${params.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Producto no encontrado");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0b0c] flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-10 h-10 border-4 border-[#00d2d3] border-t-transparent rounded-full animate-spin mb-4"></div>
          Cargando jersey...
        </div>
      </div>
    );
  }

  if (!product) return <div className="text-white text-center py-20">Producto no encontrado</div>;

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-white font-sans">
      <Navbar />
      
      <div className="pt-24 md:pt-32 pb-20 container mx-auto px-6">
        
        {/* BREADCRUMBS Y REGRESAR */}
        <div className="flex items-center gap-4 mb-8 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#00d2d3] transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Volver
          </Link>
          <span>/</span>
          <span className="uppercase tracking-widest">{product.category?.name || "Catálogo"}</span>
          <span>/</span>
          <span className="text-white truncate max-w-[200px]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          
          {/* COLUMNA IZQUIERDA: IMAGEN PRINCIPAL */}
          <div className="space-y-6">
            <div className="relative aspect-square bg-[#121212] rounded-2xl overflow-hidden border border-white/5 flex items-center justify-center group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-contain p-8 transition-transform duration-700 group-hover:scale-110 drop-shadow-2xl"
              />
              <button className="absolute top-6 right-6 p-3 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-[#00d2d3] hover:text-black transition-all">
                <Heart className="w-6 h-6" />
              </button>
            </div>
            
            {/* Mensajes de Confianza Pequeños */}
            <div className="grid grid-cols-3 gap-4">
               <div className="bg-[#121212] p-4 rounded-xl text-center border border-white/5">
                  <Truck className="w-6 h-6 text-[#00d2d3] mx-auto mb-2" />
                  <p className="text-[10px] font-bold uppercase text-gray-400">Envío Rápido</p>
               </div>
               <div className="bg-[#121212] p-4 rounded-xl text-center border border-white/5">
                  <ShieldCheck className="w-6 h-6 text-[#00d2d3] mx-auto mb-2" />
                  <p className="text-[10px] font-bold uppercase text-gray-400">Oficial</p>
               </div>
               <div className="bg-[#121212] p-4 rounded-xl text-center border border-white/5">
                  <Share2 className="w-6 h-6 text-[#00d2d3] mx-auto mb-2" />
                  <p className="text-[10px] font-bold uppercase text-gray-400">Compartir</p>
               </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: INFO Y COMPRA */}
          <div className="flex flex-col justify-center">
            
            {/* Etiquetas y Título */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-[#00d2d3] text-black text-xs font-black uppercase px-2 py-1 tracking-wider rounded-sm">
                  Nuevo
                </span>
                <span className="text-[#00d2d3] text-xs font-bold uppercase tracking-widest">
                  {product.brand || "Oficial"}
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase italic leading-none mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-500">
                {product.name}
              </h1>
              <div className="flex items-center gap-4 text-xl">
                {product.compareAtPrice > 0 && (
                   <span className="text-gray-500 line-through decoration-red-500 decoration-2">${product.compareAtPrice}</span>
                )}
                <span className="text-[#00d2d3] font-bold text-3xl">${product.price}</span>
              </div>
            </div>

            {/* Separador */}
            <div className="h-px w-full bg-white/10 my-8" />

            {/* Descripción */}
            <div className="mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-3">Descripción</h3>
              <p className="text-gray-300 leading-relaxed font-light">
                {product.description || "El jersey oficial de la temporada. Fabricado con tecnología de alta transpirabilidad para mantenerte fresco dentro y fuera de la cancha."}
              </p>
            </div>

            {/* Selector de Talla */}
            <div className="mb-10">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400">Selecciona tu talla</h3>
                <button className="flex items-center gap-1 text-xs text-[#00d2d3] hover:underline">
                  <Ruler className="w-3 h-3" /> Guía de tallas
                </button>
              </div>
              <div className="grid grid-cols-5 gap-3">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`h-12 border rounded-lg font-bold transition-all ${
                      selectedSize === size
                        ? "bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                        : "bg-transparent border-white/20 text-gray-400 hover:border-white hover:text-white"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Botón de Compra */}
            <button className="w-full bg-[#00d2d3] hover:bg-[#00eaea] text-black font-black uppercase text-lg py-5 rounded-xl shadow-[0_0_30px_rgba(0,210,211,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]">
              Agregar al Carrito — ${product.price}
            </button>
            
            <p className="text-center text-xs text-gray-500 mt-4">
              Envío gratis en compras mayores a $999 MXN
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}