"use client";
import { useState, useEffect } from "react";
import { Plus, Shield, Edit2, Trash2, X, Save, Loader2, RefreshCw, Search, ChevronLeft, ChevronRight, Trophy } from "lucide-react";

export default function AdminClubsPage() {
  const [clubs, setClubs] = useState<any[]>([]);
  const [leagues, setLeagues] = useState<any[]>([]); // Nuevo estado para ligas
  
  // UX
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Formulario
  const [formState, setFormState] = useState({ name: "", slug: "", leagueId: "" }); // Agregamos leagueId
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1. CARGAR DATOS
  const fetchData = async () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
    
    // Cargar Clubes
    fetch(`${baseUrl}/api/v1/clubs`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setClubs(data); })
      .catch(console.error);

    // Cargar Ligas
    fetch(`${baseUrl}/api/v1/leagues`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setLeagues(data); })
      .catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  // --- FILTRADO ---
  const filteredClubs = clubs.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredClubs.length / ITEMS_PER_PAGE);
  const displayedClubs = filteredClubs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  // 2. GUARDAR
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.slug) return;
    
    setLoading(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
    const url = editingId ? `${baseUrl}/api/v1/clubs/${editingId}` : `${baseUrl}/api/v1/clubs`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });

      if (res.ok) {
        resetForm();
        fetchData(); // Recargar todo
      } else {
        const err = await res.json();
        alert(err.error || "Error al guardar");
      }
    } catch(e) { console.error(e); } 
    finally { setLoading(false); }
  };

  // 3. ELIMINAR
  const handleDelete = async (id: string) => {
    if(!confirm("¿Seguro? Si borras el equipo, los productos asignados se quedarán sin equipo.")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}/api/v1/clubs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
        if (editingId === id) resetForm();
      } else {
        alert("No se puede eliminar (quizá tiene productos asociados).");
      }
    } catch(e) { console.error(e); }
  };

  // Helpers
  const startEdit = (item: any) => {
    setEditingId(item.id);
    setFormState({ name: item.name, slug: item.slug, leagueId: item.leagueId || "" });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const resetForm = () => {
    setEditingId(null);
    setFormState({ name: "", slug: "", leagueId: "" });
  };
  const generateSlug = (text: string) => text.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
  const handleNameChange = (e: any) => {
    const val = e.target.value;
    setFormState(prev => ({ ...prev, name: val, slug: !editingId ? generateSlug(val) : prev.slug }));
  };
  const regenerateSlug = () => setFormState(prev => ({ ...prev, slug: generateSlug(prev.name) }));

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic text-white flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#00d2d3]" /> 
            {editingId ? "Editar Equipo" : "Equipos (Clubes)"}
          </h1>
          <p className="text-gray-400 text-sm mt-1">Gestiona los equipos y sus ligas.</p>
        </div>
      </div>

      {/* FORMULARIO */}
      <div className={`p-6 rounded-xl border transition-colors ${editingId ? "bg-[#00d2d3]/5 border-[#00d2d3]" : "bg-[#121212] border-white/5"}`}>
        <div className="flex justify-between items-center mb-4">
           <h3 className={`font-bold text-sm uppercase ${editingId ? "text-[#00d2d3]" : "text-white"}`}>
             {editingId ? "Editando Equipo" : "Crear Nuevo Equipo"}
           </h3>
           {editingId && <button onClick={resetForm} className="text-xs flex items-center gap-1 text-gray-400 hover:text-white"><X className="w-3 h-3" /> Cancelar</button>}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-[10px] uppercase text-gray-500 mb-1">Nombre</label>
              <input type="text" required value={formState.name} onChange={handleNameChange} placeholder="Ej: Kansas City Chiefs" className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#00d2d3] outline-none" />
            </div>
            <div className="flex-1 w-full relative">
              <label className="block text-[10px] uppercase text-gray-500 mb-1">Slug URL</label>
              <div className="relative">
                <input type="text" required value={formState.slug} onChange={e => setFormState({...formState, slug: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-gray-400 font-mono text-sm focus:border-[#00d2d3] outline-none pr-8" />
                {editingId && <button type="button" onClick={regenerateSlug} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#00d2d3]"><RefreshCw className="w-4 h-4" /></button>}
              </div>
            </div>
          </div>

          {/* SELECTOR DE LIGA */}
          <div>
             <label className="block text-[10px] uppercase text-gray-500 mb-1">Liga / Categoría</label>
             <select 
               value={formState.leagueId}
               onChange={e => setFormState({...formState, leagueId: e.target.value})}
               className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#00d2d3] outline-none"
             >
               <option value="">-- Selecciona una liga --</option>
               {leagues.map((league) => (
                 <option key={league.id} value={league.id}>{league.name}</option>
               ))}
             </select>
             <p className="text-[10px] text-gray-600 mt-1">Esto agrupa al equipo en las pestañas del selector de productos.</p>
          </div>

          <button type="submit" disabled={loading} className={`font-bold p-2.5 rounded-lg transition-colors w-full flex justify-center items-center shadow-lg ${editingId ? "bg-yellow-500 hover:bg-yellow-400 text-black" : "bg-[#00d2d3] hover:bg-[#00b5b6] text-black"}`}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingId ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />)}
          </button>
        </form>
      </div>

      {/* LISTA */}
      <div className="space-y-3">
        {displayedClubs.map(club => (
          <div key={club.id} className="flex items-center justify-between p-4 bg-[#121212] border border-white/5 rounded-lg hover:border-white/20 transition-all">
            <div>
              <h4 className="font-bold text-white text-base">{club.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-300 font-mono">/teams/{club.slug}</span>
                {/* Etiqueta de Liga */}
                {club.league && (
                  <span className="text-[10px] bg-[#00d2d3]/10 text-[#00d2d3] px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> {club.league.name}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => startEdit(club)} className="p-2 text-gray-400 hover:text-[#00d2d3] hover:bg-white/5 rounded-lg"><Edit2 className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(club.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
      
      {/* PAGINACIÓN */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4 border-t border-white/5">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg bg-white/5 disabled:opacity-30 text-white"><ChevronLeft className="w-5 h-5" /></button>
          <span className="text-sm text-gray-400 font-mono">{currentPage} / {totalPages}</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg bg-white/5 disabled:opacity-30 text-white"><ChevronRight className="w-5 h-5" /></button>
        </div>
      )}
    </div>
  );
}