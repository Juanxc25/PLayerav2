"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Upload, Loader2 } from "lucide-react";
import Link from "next/link";

export default function EditProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ESTADO COMPLETO (Igual que en 'Crear')
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    price: "",
    compareAtPrice: "",
    imageUrl: "",
    description: "",
    brand: "",
    gender: "HOMBRE",
    type: "STADIUM",
    categoryId: ""
  });

  // 1. CARGAR DATOS
  useEffect(() => {
    fetch(`http://localhost:4000/api/v1/products/${params.id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Producto no encontrado");
        return res.json();
      })
      .then((data) => {
        setFormData({
          name: data.name || "",
          slug: data.slug || "",
          price: data.price ? data.price.toString() : "",
          compareAtPrice: data.compareAtPrice ? data.compareAtPrice.toString() : "",
          imageUrl: data.imageUrl || "",
          description: data.description || "",
          brand: data.brand || "", // Ahora sí cargamos la marca
          gender: data.gender || "HOMBRE", // Y el género
          type: data.type || "STADIUM", // Y el tipo
          categoryId: data.categoryId || ""
        });
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [params.id]);

  // 2. ACTUALIZAR (PUT)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:4000/api/v1/products/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
        }),
      });

      if (!res.ok) throw new Error("Error al actualizar");
      
      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-white">Cargando...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="flex items-center gap-4">
        <Link href="/admin/products" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </Link>
        <div>
          <h1 className="text-3xl font-black uppercase italic text-white">Editar Producto</h1>
          <p className="text-gray-400 text-sm">ID: {params.id}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUMNA IZQUIERDA */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Bloque 1: Info Básica */}
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Nombre</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Slug</label>
              <input type="text" required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-gray-400 font-mono text-sm focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Descripción</label>
              <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none resize-none" />
            </div>
          </div>

          {/* Bloque 2: Precios */}
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Precio Final</label>
              <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Precio Antes</label>
              <input type="number" step="0.01" value={formData.compareAtPrice} onChange={e => setFormData({...formData, compareAtPrice: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
          </div>

          {/* Bloque 3: Detalles (Faltaba esto) */}
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Marca</label>
              <input type="text" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Género</label>
              <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none appearance-none">
                <option value="HOMBRE">Hombre</option>
                <option value="MUJER">Mujer</option>
                <option value="NINO">Niño</option>
                <option value="UNISEX">Unisex</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Versión</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none appearance-none">
                <option value="STADIUM">Stadium</option>
                <option value="MATCH">Match</option>
                <option value="RETRO">Retro</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">ID Categoría</label>
              <input type="text" value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white font-mono text-xs focus:border-[#00d2d3] outline-none" />
            </div>
          </div>

        </div>

        {/* COLUMNA DERECHA */}
        <div className="space-y-6">
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl text-center space-y-4">
             <div className="w-full aspect-square bg-black/30 rounded-lg flex items-center justify-center overflow-hidden border border-white/10">
               {formData.imageUrl ? <img src={formData.imageUrl} className="w-full h-full object-cover" /> : <Upload className="w-8 h-8 text-gray-600" />}
             </div>
             <input type="url" placeholder="URL Imagen" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#00d2d3] outline-none" />
          </div>

          <button type="submit" disabled={saving} className="w-full bg-[#00d2d3] text-black font-black uppercase py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#00b5b6] transition-colors disabled:opacity-50">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {saving ? "Guardando..." : "Actualizar Cambios"}
          </button>
          
          {error && <p className="text-red-500 text-xs text-center bg-red-500/10 p-3 rounded">{error}</p>}
        </div>
      </form>
    </div>
  );
}