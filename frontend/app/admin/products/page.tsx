"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Search, Image as ImageIcon, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null); // Estado para saber cuál se está borrando
  
  // PAGINACIÓN
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // 1. CARGAR PRODUCTOS
  const fetchProducts = (pageNumber: number) => {
    setLoading(true);
    fetch(`http://localhost:4000/api/v1/products?page=${pageNumber}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.items && Array.isArray(data.items)) {
            setProducts(data.items);
        } else {
            setProducts([]);
        }
        if (data.pagination) {
            setTotalPages(data.pagination.totalPages);
            setTotalItems(data.pagination.total);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error:", err);
        setLoading(false);
      });
  };

  // 2. FUNCIÓN ELIMINAR (DELETE)
  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este producto para siempre?")) return;

    setDeletingId(id); // Activamos spinner de carga en ese botón
    try {
      const res = await fetch(`http://localhost:4000/api/v1/products/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        // Recargar la lista para que desaparezca
        fetchProducts(page);
      } else {
        alert("Error al eliminar. Revisa la consola.");
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión con el servidor.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, [page]);

  return (
    <div className="space-y-6 text-white pb-10">
      
      {/* CABECERA */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black uppercase italic">Productos</h1>
          <p className="text-gray-400 text-sm">
            Total: {totalItems} productos • Página {page} de {totalPages}
          </p>
        </div>
        <Link href="/admin/products/new" className="bg-[#00d2d3] text-black font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-[#00b5b6] transition-colors">
          <Plus className="w-5 h-5" /> Nuevo
        </Link>
      </div>

      {/* TABLA */}
      <div className="bg-[#121212] border border-white/5 rounded-xl flex flex-col">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider border-b border-white/5">
                  <th className="p-4 font-bold">Imagen</th>
                  <th className="p-4 font-bold">Nombre</th>
                  <th className="p-4 font-bold">Categoría / Marca</th>
                  <th className="p-4 font-bold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {loading ? (
                   [...Array(5)].map((_, i) => (
                     <tr key={i} className="animate-pulse">
                       <td className="p-4"><div className="h-10 w-10 bg-white/10 rounded"></div></td>
                       <td className="p-4"><div className="h-4 w-32 bg-white/10 rounded"></div></td>
                       <td className="p-4"><div className="h-4 w-20 bg-white/10 rounded"></div></td>
                       <td className="p-4"></td>
                     </tr>
                   ))
                ) : products.map((p: any) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                        <div className="w-12 h-12 bg-white/10 rounded overflow-hidden flex items-center justify-center border border-white/5">
                          {p.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.imageUrl} className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-gray-500" />
                          )}
                        </div>
                    </td>
                    <td className="p-4 font-bold text-white">
                        {p.name}
                        {p.price > 0 && <span className="block text-xs text-[#00d2d3] font-normal">${p.price}</span>}
                    </td>
                    <td className="p-4 text-gray-400">
                        {p.category?.name || "General"}
                        <span className="block text-xs text-gray-600">{p.brand}</span>
                    </td>
                    
                    {/* --- AQUÍ ESTÁN LOS BOTONES CONECTADOS --- */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        
                        {/* BOTÓN EDITAR: Ahora lleva a la página dinámica [id] */}
                        <Link 
                          href={`/admin/products/${p.id}`}
                          className="p-2 border border-white/10 rounded hover:bg-white/10 hover:text-[#00d2d3] transition-colors text-gray-400"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        {/* BOTÓN BORRAR: Ejecuta la función handleDelete */}
                        <button 
                          onClick={() => handleDelete(p.id)}
                          disabled={deletingId === p.id}
                          className="p-2 border border-white/10 rounded hover:bg-red-500/20 hover:text-red-500 transition-colors text-gray-400 disabled:opacity-50"
                          title="Eliminar"
                        >
                          {deletingId === p.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
        </div>

        {/* BARRA DE PAGINACIÓN */}
        <div className="border-t border-white/10 p-4 bg-[#1a1a1a] rounded-b-xl flex items-center justify-between">
           <span className="text-xs text-gray-500">
             Mostrando hasta 10 resultados
           </span>
           <div className="flex items-center gap-4">
             <span className="text-sm font-bold">
                Pág {page} / {totalPages || 1}
             </span>
             <div className="flex gap-2">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1 || loading}
                  className="p-2 rounded bg-white/10 hover:bg-[#00d2d3] hover:text-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setPage(p => (page < totalPages ? p + 1 : p))}
                  disabled={page >= totalPages || loading}
                  className="p-2 rounded bg-white/10 hover:bg-[#00d2d3] hover:text-black disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
             </div>
           </div>
        </div>

      </div>
    </div>
  );
}