"use client";
import { useState, useEffect } from "react";
import { Plus, Tag, Edit2, Trash2, X, Save, Loader2, RefreshCw, Search, ChevronLeft, ChevronRight } from "lucide-react";

export default function AdminTagsPage() {
  const [tags, setTags] = useState<any[]>([]);
  
  // Estados para UX (Búsqueda y Paginación)
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  // Estado del formulario
  const [formState, setFormState] = useState({ name: "", slug: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1. CARGAR TAGS
  const fetchTags = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}/api/v1/tags`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTags(data);
      })
      .catch(err => console.error("Error cargando tags:", err));
  };

  useEffect(() => { fetchTags(); }, []);

  // --- LÓGICA DE FILTRADO Y PAGINACIÓN ---
  
  // 1. Primero filtramos por búsqueda
  const filteredTags = tags.filter(tag => 
    tag.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    tag.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 2. Calculamos total de páginas
  const totalPages = Math.ceil(filteredTags.length / ITEMS_PER_PAGE);

  // 3. Obtenemos los tags de la página actual
  const paginatedTags = filteredTags.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reiniciar a página 1 si buscas algo
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ---------------------------------------

  // 2. GUARDAR (CREATE / UPDATE)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.slug) return;
    
    setLoading(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
    
    const url = editingId 
      ? `${baseUrl}/api/v1/tags/${editingId}`
      : `${baseUrl}/api/v1/tags`;
    
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });

      if (res.ok) {
        resetForm();
        fetchTags();
      } else {
        const error = await res.json();
        alert(error.error || "Error al guardar");
      }
    } catch(e) {
      console.error(e);
      alert("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  // 3. ELIMINAR
  const handleDelete = async (id: string) => {
    if(!confirm("¿Estás seguro? Se quitará de todos los productos.")) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}/api/v1/tags/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        fetchTags();
        if (editingId === id) resetForm(); 
      } else {
        alert("Error al eliminar.");
      }
    } catch(e) { console.error(e); }
  };

  const startEdit = (tag: any) => {
    setEditingId(tag.id);
    setFormState({ name: tag.name, slug: tag.slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormState({ name: "", slug: "" });
  };

  const generateSlug = (text: string) => {
    return text.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  };

  const handleNameChange = (e: any) => {
    const val = e.target.value;
    setFormState(prev => ({ 
      ...prev, 
      name: val,
      slug: !editingId ? generateSlug(val) : prev.slug 
    }));
  };

  const regenerateSlug = () => {
    setFormState(prev => ({ ...prev, slug: generateSlug(prev.name) }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-white flex items-center gap-3">
            <Tag className="w-8 h-8 text-[#00d2d3]" /> 
            {editingId ? "Editar Estilo" : "Etiquetas (Estilos)"}
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {filteredTags.length} etiquetas en total.
          </p>
        </div>
      </div>

      {/* FORMULARIO */}
      <div className={`p-6 rounded-xl border transition-colors ${editingId ? "bg-[#00d2d3]/5 border-[#00d2d3]" : "bg-[#121212] border-white/5"}`}>
        <div className="flex justify-between items-center mb-4">
           <h3 className={`font-bold text-sm uppercase ${editingId ? "text-[#00d2d3]" : "text-white"}`}>
             {editingId ? "Editando Etiqueta" : "Crear Nuevo Estilo"}
           </h3>
           {editingId && (
             <button onClick={resetForm} className="text-xs flex items-center gap-1 text-gray-400 hover:text-white transition-colors">
               <X className="w-3 h-3" /> Cancelar
             </button>
           )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-[10px] uppercase text-gray-500 mb-1">Nombre</label>
            <input 
              type="text" 
              required
              value={formState.name} 
              onChange={handleNameChange}
              placeholder="Ej: Manga Larga"
              className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#00d2d3] outline-none transition-colors"
            />
          </div>
          <div className="flex-1 w-full relative">
            <label className="block text-[10px] uppercase text-gray-500 mb-1">Slug URL</label>
            <div className="relative">
              <input 
                type="text" 
                required
                value={formState.slug}
                onChange={e => setFormState({...formState, slug: e.target.value})}
                className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-gray-400 font-mono text-sm focus:border-[#00d2d3] outline-none transition-colors pr-8"
              />
              {editingId && (
                <button 
                  type="button"
                  onClick={regenerateSlug}
                  title="Regenerar Slug"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00d2d3]"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className={`font-bold p-2.5 rounded-lg transition-colors w-full sm:w-auto flex justify-center items-center shadow-lg ${
              editingId 
                ? "bg-yellow-500 hover:bg-yellow-400 text-black shadow-yellow-500/20" 
                : "bg-[#00d2d3] hover:bg-[#00b5b6] text-black shadow-[#00d2d3]/20"
            }`}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingId ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />)}
          </button>
        </form>
      </div>

      {/* --- BARRA DE BÚSQUEDA --- */}
      <div className="relative">
        <input 
          type="text" 
          placeholder="Buscar etiquetas..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#121212] border border-white/10 rounded-lg px-4 py-3 pl-10 text-white focus:border-[#00d2d3] outline-none transition-colors"
        />
        <Search className="w-5 h-5 text-gray-500 absolute left-3 top-3.5" />
      </div>

      {/* LISTA DE TAGS */}
      <div className="space-y-3">
        {paginatedTags.map(tag => (
          <div key={tag.id} className={`flex items-center justify-between p-4 border rounded-lg transition-all ${editingId === tag.id ? "border-[#00d2d3] bg-[#00d2d3]/5 ring-1 ring-[#00d2d3]" : "bg-[#121212] border-white/5 hover:border-white/20"}`}>
            <div>
              <h4 className="font-bold text-white text-base">{tag.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-300 font-mono">/collections/{tag.slug}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => startEdit(tag)} className="p-2 text-gray-400 hover:text-[#00d2d3] hover:bg-white/5 rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(tag.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        
        {!loading && filteredTags.length === 0 && (
          <div className="text-center py-12 bg-[#121212] border border-white/5 rounded-xl border-dashed">
            <p className="text-gray-500 font-medium">No se encontraron resultados.</p>
          </div>
        )}
      </div>

      {/* --- PAGINACIÓN --- */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4 border-t border-white/5">
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <span className="text-sm text-gray-400 font-mono">
            Página <span className="text-white font-bold">{currentPage}</span> de {totalPages}
          </span>

          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-white"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

    </div>
  );
}