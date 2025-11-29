"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Upload, Loader2 } from "lucide-react";
import Link from "next/link";

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ESTADO DEL FORMULARIO (Actualizado con nuevos campos)
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    price: "",
    compareAtPrice: "", // NUEVO: Precio antes de oferta
    imageUrl: "",
    description: "",
    brand: "",
    gender: "HOMBRE",   // NUEVO
    type: "STADIUM",    // NUEVO
    categoryId: ""
  });

  // Generar Slug automático
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
    setFormData({ ...formData, name, slug });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:4000/api/v1/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Enviamos los datos (convertimos precios a números)
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear el producto");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* CABECERA */}
      <div className="flex items-center gap-4">
        <Link href="/admin/products" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </Link>
        <div>
          <h1 className="text-3xl font-black uppercase italic text-white">Nuevo Producto</h1>
          <p className="text-gray-400 text-sm">Agrega un nuevo jersey al catálogo</p>
        </div>
      </div>

      {/* FORMULARIO */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUMNA IZQUIERDA: Datos principales */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Bloque Básico */}
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Nombre del Producto</label>
              <input 
                type="text" required
                value={formData.name}
                onChange={handleNameChange}
                placeholder="Ej: Real Madrid Home 24/25"
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Slug</label>
              <input 
                type="text" required
                value={formData.slug}
                onChange={(e) => setFormData({...formData, slug: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-gray-400 text-sm font-mono focus:border-[#00d2d3] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Descripción</label>
              <textarea 
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none resize-none"
              />
            </div>
          </div>

          {/* BLOQUE DE PRECIOS */}
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Precio Final (MXN)</label>
              <input 
                type="number" required min="0" step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Precio Original (Antes)</label>
              <input 
                type="number" min="0" step="0.01" placeholder="Opcional"
                value={formData.compareAtPrice}
                onChange={(e) => setFormData({...formData, compareAtPrice: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none"
              />
              <p className="text-[10px] text-gray-600 mt-1">Si lo llenas, el producto saldrá como "Oferta".</p>
            </div>
          </div>

          {/* BLOQUE DE DETALLES */}
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Marca */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Marca</label>
              <input 
                type="text" placeholder="Nike"
                value={formData.brand}
                onChange={(e) => setFormData({...formData, brand: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none"
              />
            </div>

            {/* Género */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Género</label>
              <select 
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none appearance-none cursor-pointer"
              >
                <option value="HOMBRE">Hombre</option>
                <option value="MUJER">Mujer</option>
                <option value="NINO">Niño</option>
                <option value="UNISEX">Unisex</option>
              </select>
            </div>

            {/* Versión */}
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Versión</label>
              <select 
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none appearance-none cursor-pointer"
              >
                <option value="STADIUM">Stadium (Fan)</option>
                <option value="MATCH">Match (Jugador)</option>
                <option value="RETRO">Retro</option>
              </select>
            </div>

             {/* Categoría */}
             <div className="md:col-span-3 mt-2">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">ID Categoría (UUID)</label>
              <input 
                type="text" required
                value={formData.categoryId}
                onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white font-mono text-xs focus:border-[#00d2d3] outline-none"
              />
              <p className="text-[10px] text-gray-600 mt-1">*Copia un ID válido desde Prisma Studio.</p>
            </div>
          </div>
        </div>

        {/* COLUMNA DERECHA: Imagen y Guardar */}
        <div className="space-y-6">
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-full aspect-square bg-black/30 rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden relative">
              {formData.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-gray-600">
                  <Upload className="w-8 h-8 mx-auto mb-2" />
                  <span className="text-xs">Vista previa</span>
                </div>
              )}
            </div>
            
            <div className="w-full">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1 text-left">URL de la Imagen</label>
              <input 
                type="url" 
                placeholder="https://..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#00d2d3] outline-none"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#00d2d3] hover:bg-[#00b5b6] text-black font-black uppercase py-4 rounded-xl shadow-[0_0_20px_rgba(0,210,211,0.2)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {loading ? "Guardando..." : "Guardar Producto"}
          </button>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs text-center">
              {error}
            </div>
          )}
        </div>

      </form>
    </div>
  );
}