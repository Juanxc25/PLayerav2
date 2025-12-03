"use client";
import { useState, useEffect } from "react";
import { Plus, Trophy, Edit2, Trash2, X, Save, Loader2, RefreshCw } from "lucide-react";

export default function AdminLeaguesPage() {
  const [leagues, setLeagues] = useState<any[]>([]);
  const [formState, setFormState] = useState({ name: "", slug: "", country: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1. CARGAR LIGAS
  const fetchLeagues = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}/api/v1/leagues`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setLeagues(data); });
  };
  useEffect(() => { fetchLeagues(); }, []);

  // 2. GUARDAR
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.slug) return;
    setLoading(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
    const url = editingId ? `${baseUrl}/api/v1/leagues/${editingId}` : `${baseUrl}/api/v1/leagues`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });
      if (res.ok) { resetForm(); fetchLeagues(); }
      else { alert("Error al guardar (¿slug duplicado?)"); }
    } catch(e) { console.error(e); } 
    finally { setLoading(false); }
  };

  // 3. ELIMINAR
  const handleDelete = async (id: string) => {
    if(!confirm("¿Seguro? No podrás borrarla si ya tiene equipos asignados.")) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}/api/v1/leagues/${id}`, { method: 'DELETE' });
      if (res.ok) { fetchLeagues(); if (editingId === id) resetForm(); }
      else { alert("Error al eliminar"); }
    } catch(e) { console.error(e); }
  };

  // Helpers
  const startEdit = (item: any) => {
    setEditingId(item.id);
    setFormState({ name: item.name, slug: item.slug, country: item.country || "" });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const resetForm = () => {
    setEditingId(null);
    setFormState({ name: "", slug: "", country: "" });
  };
  const handleNameChange = (e: any) => {
    const val = e.target.value;
    setFormState(prev => ({ ...prev, name: val, slug: !editingId ? val.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') : prev.slug }));
  };
  const regenerateSlug = () => setFormState(prev => ({ ...prev, slug: prev.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') }));

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-black uppercase italic text-white flex items-center gap-3">
          <Trophy className="w-8 h-8 text-[#00d2d3]" /> 
          {editingId ? "Editar Liga" : "Ligas / Competiciones"}
        </h1>
        <p className="text-gray-400 text-sm mt-1">Define las categorías mayores: NBA, NFL, Liga MX...</p>
      </div>

      {/* FORMULARIO */}
      <div className={`p-6 rounded-xl border transition-colors ${editingId ? "bg-[#00d2d3]/5 border-[#00d2d3]" : "bg-[#121212] border-white/5"}`}>
        <div className="flex justify-between items-center mb-4">
           <h3 className={`font-bold text-sm uppercase ${editingId ? "text-[#00d2d3]" : "text-white"}`}>
             {editingId ? "Editando Liga" : "Crear Nueva Liga"}
           </h3>
           {editingId && <button onClick={resetForm} className="text-xs flex items-center gap-1 text-gray-400 hover:text-white"><X className="w-3 h-3" /> Cancelar</button>}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[10px] uppercase text-gray-500 mb-1">Nombre</label>
              <input type="text" required value={formState.name} onChange={handleNameChange} placeholder="Ej: NFL" className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#00d2d3] outline-none" />
            </div>
            <div className="relative">
              <label className="block text-[10px] uppercase text-gray-500 mb-1">Slug URL</label>
              <input type="text" required value={formState.slug} onChange={e => setFormState({...formState, slug: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-gray-400 font-mono text-sm focus:border-[#00d2d3] outline-none pr-8" />
              {editingId && <button type="button" onClick={regenerateSlug} className="absolute right-2 top-[26px] text-gray-500 hover:text-[#00d2d3]"><RefreshCw className="w-4 h-4" /></button>}
            </div>
            <div>
              <label className="block text-[10px] uppercase text-gray-500 mb-1">País / Región (Opcional)</label>
              <input type="text" value={formState.country} onChange={e => setFormState({...formState, country: e.target.value})} placeholder="Ej: USA" className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#00d2d3] outline-none" />
            </div>
          </div>
          <button type="submit" disabled={loading} className={`font-bold p-2.5 rounded-lg transition-colors w-full flex justify-center items-center shadow-lg ${editingId ? "bg-yellow-500 hover:bg-yellow-400 text-black" : "bg-[#00d2d3] hover:bg-[#00b5b6] text-black"}`}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingId ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />)}
          </button>
        </form>
      </div>

      {/* LISTA */}
      <div className="space-y-3">
        {leagues.map(league => (
          <div key={league.id} className="flex items-center justify-between p-4 bg-[#121212] border border-white/5 rounded-lg hover:border-white/20 transition-all">
            <div>
              <h4 className="font-bold text-white text-base">{league.name}</h4>
              <p className="text-[10px] text-gray-500 font-mono mt-1">/leagues/{league.slug} • {league.country || "Internacional"}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => startEdit(league)} className="p-2 text-gray-400 hover:text-[#00d2d3] hover:bg-white/5 rounded-lg"><Edit2 className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(league.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {leagues.length === 0 && <p className="text-center text-gray-500 text-sm py-4">No hay ligas registradas.</p>}
      </div>
    </div>
  );
}