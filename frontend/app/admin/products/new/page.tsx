"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Upload, Loader2, Tag, Search, ChevronLeft, ChevronRight, Shield } from "lucide-react";
import Link from "next/link";

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [clubs, setClubs] = useState<any[]>([]); 
  const [tags, setTags] = useState<any[]>([]); 
  const [error, setError] = useState("");

  // --- ESTADOS PARA FILTROS DE CLUBES ---
  const [clubSearch, setClubSearch] = useState("");
  const [clubPage, setClubPage] = useState(1);
  const [selectedLeague, setSelectedLeague] = useState(""); 
  const CLUBS_PER_PAGE = 6; 

  // --- ESTADOS PARA TAGS ---
  const [tagSearch, setTagSearch] = useState("");
  const [tagPage, setTagPage] = useState(1);
  const TAGS_PER_PAGE = 8; 

  // ESTADO DEL FORMULARIO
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
    categoryId: "",
    clubId: "",
    tagIds: [] as string[],
  });

  // 1. CARGAR DATOS
  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
    
    fetch(`${baseUrl}/api/v1/clubs`)
      .then((res) => res.json())
      .then((data) => { if (Array.isArray(data)) setClubs(data); })
      .catch((err) => console.error(err));

    fetch(`${baseUrl}/api/v1/tags`)
      .then((res) => res.json())
      .then((data) => { if (Array.isArray(data)) setTags(data); })
      .catch((err) => console.error(err));
  }, []);

  // --- OPTIMIZACIÓN: OBTENER LIGAS Y CONTEOS CON USEMEMO ---
  const leaguesData = useMemo(() => {
    const map = new Map<string, number>();
    clubs.forEach(c => {
      const leagueName = c.league?.name;
      if (leagueName) {
        map.set(leagueName, (map.get(leagueName) || 0) + 1);
      }
    });
    // Convertimos a array y ordenamos alfabéticamente
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [clubs]);

  // --- OPTIMIZACIÓN: FILTRADO DE CLUBES ---
  const filteredClubs = useMemo(() => {
    return clubs.filter(club => {
      const matchesSearch = club.name.toLowerCase().includes(clubSearch.toLowerCase());
      const matchesLeague = selectedLeague ? club.league?.name === selectedLeague : true;
      return matchesSearch && matchesLeague;
    });
  }, [clubs, clubSearch, selectedLeague]);

  const totalClubPages = Math.ceil(filteredClubs.length / CLUBS_PER_PAGE);
  const displayedClubs = filteredClubs.slice((clubPage - 1) * CLUBS_PER_PAGE, clubPage * CLUBS_PER_PAGE);
  
  useEffect(() => { setClubPage(1); }, [clubSearch, selectedLeague]);


  // --- OPTIMIZACIÓN: FILTRADO DE TAGS ---
  const filteredTags = useMemo(() => {
    return tags.filter(tag => tag.name.toLowerCase().includes(tagSearch.toLowerCase()));
  }, [tags, tagSearch]);

  const totalTagPages = Math.ceil(filteredTags.length / TAGS_PER_PAGE);
  const displayedTags = filteredTags.slice((tagPage - 1) * TAGS_PER_PAGE, tagPage * TAGS_PER_PAGE);
  useEffect(() => { setTagPage(1); }, [tagSearch]);


  // HANDLERS
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
    setFormData({ ...formData, name, slug });
  };

  const handleTagChange = (tagId: string) => {
    setFormData(prev => {
      const newTags = prev.tagIds.includes(tagId)
        ? prev.tagIds.filter(id => id !== tagId)
        : [...prev.tagIds, tagId];
      return { ...prev, tagIds: newTags };
    });
  };

  const handleClubSelect = (clubId: string) => {
    setFormData({ ...formData, clubId });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000'}/api/v1/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : null,
          clubId: formData.clubId || undefined, 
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
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      
      <div className="flex items-center gap-4">
        <Link href="/admin/products" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </Link>
        <div>
          <h1 className="text-3xl font-black uppercase italic text-white">Nuevo Producto</h1>
          <p className="text-gray-400 text-sm">Agrega un nuevo jersey al catálogo</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div className="md:col-span-2 space-y-6">
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Nombre</label>
              <input type="text" required value={formData.name} onChange={handleNameChange} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Slug</label>
              <input type="text" required value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-gray-400 text-sm font-mono focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Descripción</label>
              <textarea rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none resize-none" />
            </div>
          </div>

          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Precio Final</label>
              <input type="number" required step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Precio Antes</label>
              <input type="number" step="0.01" value={formData.compareAtPrice} onChange={(e) => setFormData({...formData, compareAtPrice: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
            </div>
          </div>

          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl space-y-8">
            
            {/* --- SELECTOR DE EQUIPOS OPTIMIZADO --- */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold uppercase text-[#00d2d3] mb-3">
                <Shield className="w-4 h-4" /> Asignar Equipo (Club)
              </label>

              {/* PESTAÑAS DE LIGAS */}
              <div className="flex gap-2 overflow-x-auto pb-2 mb-2 scrollbar-hide">
                 <button 
                   type="button"
                   onClick={() => setSelectedLeague("")}
                   className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap transition-colors border ${
                     selectedLeague === "" 
                       ? "bg-[#00d2d3] text-black border-[#00d2d3]" 
                       : "bg-transparent text-gray-400 border-white/10 hover:border-white/30 hover:text-white"
                   }`}
                 >
                   Todas ({clubs.length})
                 </button>
                 {leaguesData.map(([name, count]) => (
                   <button 
                     key={name}
                     type="button"
                     onClick={() => setSelectedLeague(name)}
                     className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap transition-colors border ${
                       selectedLeague === name 
                         ? "bg-[#00d2d3] text-black border-[#00d2d3]" 
                         : "bg-transparent text-gray-400 border-white/10 hover:border-white/30 hover:text-white"
                   }`}
                   >
                     {name} <span className="opacity-60 ml-1">({count})</span>
                   </button>
                 ))}
              </div>

              {/* BUSCADOR */}
              <div className="relative mb-3">
                <input 
                  type="text" 
                  placeholder={`Buscar en ${selectedLeague || "todos"}...`}
                  value={clubSearch}
                  onChange={(e) => setClubSearch(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 pl-9 text-xs text-white focus:border-[#00d2d3] outline-none transition-all"
                />
                <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
              </div>

              {/* GRID DE CLUBES */}
              <div className="grid grid-cols-2 gap-2 mb-3 min-h-[100px] content-start">
                {/* Botón "Sin Equipo" - SOLO aparece si estamos en "Todas" */}
                {selectedLeague === "" && (
                  <div 
                      onClick={() => handleClubSelect("")}
                      className={`p-3 rounded border cursor-pointer transition-all text-xs text-center flex items-center justify-center ${
                        formData.clubId === "" 
                        ? "border-[#00d2d3] bg-[#00d2d3]/10 text-white font-bold" 
                        : "border-white/5 bg-white/5 text-gray-400 hover:bg-white/10"
                      }`}
                  >
                    Sin Equipo / General
                  </div>
                )}

                {displayedClubs.map((club) => (
                  <div 
                    key={club.id}
                    onClick={() => handleClubSelect(club.id)}
                    className={`p-3 rounded border cursor-pointer transition-all text-xs truncate ${
                      formData.clubId === club.id 
                      ? "border-[#00d2d3] bg-[#00d2d3]/10 text-white font-bold" 
                      : "border-white/5 bg-white/5 text-gray-300 hover:bg-white/10"
                    }`}
                    title={club.name}
                  >
                    {club.name}
                  </div>
                ))}
                
                {displayedClubs.length === 0 && (
                  <div className="col-span-2 text-center py-4 text-gray-500 text-xs italic border border-dashed border-white/10 rounded">
                    No se encontraron equipos en esta liga.
                  </div>
                )}
              </div>
              
               {/* PAGINACIÓN CLUBES */}
               {totalClubPages > 1 && (
                <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg">
                   <button type="button" onClick={() => setClubPage(p => Math.max(1, p - 1))} disabled={clubPage === 1} className="p-1 hover:bg-white/10 rounded disabled:opacity-30"><ChevronLeft className="w-4 h-4 text-white" /></button>
                   <span className="text-[10px] text-gray-400">{clubPage} / {totalClubPages}</span>
                   <button type="button" onClick={() => setClubPage(p => Math.min(totalClubPages, p + 1))} disabled={clubPage === totalClubPages} className="p-1 hover:bg-white/10 rounded disabled:opacity-30"><ChevronRight className="w-4 h-4 text-white" /></button>
                </div>
              )}
            </div>

            {/* --- SELECTOR DE TAGS --- */}
            <div className="pt-4 border-t border-white/10">
              <label className="flex items-center gap-2 text-xs font-bold uppercase text-[#00d2d3] mb-3">
                <Tag className="w-4 h-4" /> Etiquetas / Estilos
              </label>
              
              <div className="relative mb-3">
                <input 
                  type="text" 
                  placeholder="Buscar etiquetas..." 
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 pl-9 text-xs text-white focus:border-[#00d2d3] outline-none"
                />
                <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3 min-h-[100px] content-start">
                {displayedTags.map((tag) => (
                  <label key={tag.id} className="flex items-center gap-2 p-2 rounded bg-white/5 hover:bg-white/10 cursor-pointer transition-colors border border-white/5 has-[:checked]:border-[#00d2d3] has-[:checked]:bg-[#00d2d3]/10 h-fit">
                    <input 
                      type="checkbox" 
                      className="accent-[#00d2d3]"
                      checked={formData.tagIds.includes(tag.id)}
                      onChange={() => handleTagChange(tag.id)}
                    />
                    <span className="text-xs text-gray-300 select-none truncate" title={tag.name}>{tag.name}</span>
                  </label>
                ))}
              </div>

              {totalTagPages > 1 && (
                <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg">
                   <button type="button" onClick={() => setTagPage(p => Math.max(1, p - 1))} disabled={tagPage === 1} className="p-1 hover:bg-white/10 rounded disabled:opacity-30"><ChevronLeft className="w-4 h-4 text-white" /></button>
                   <span className="text-[10px] text-gray-400">{tagPage} / {totalTagPages}</span>
                   <button type="button" onClick={() => setTagPage(p => Math.min(totalTagPages, p + 1))} disabled={tagPage === totalTagPages} className="p-1 hover:bg-white/10 rounded disabled:opacity-30"><ChevronRight className="w-4 h-4 text-white" /></button>
                </div>
              )}
              
              <div className="mt-2 text-right">
                 <p className="text-[10px] text-gray-500">Tags seleccionados: <span className="text-[#00d2d3] font-bold">{formData.tagIds.length}</span></p>
              </div>
            </div>

            {/* OTROS CAMPOS */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Marca</label>
                <input type="text" value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Género</label>
                <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none">
                  <option value="HOMBRE">Hombre</option>
                  <option value="MUJER">Mujer</option>
                  <option value="NINO">Niño</option>
                  <option value="UNISEX">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Versión</label>
                <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#00d2d3] outline-none">
                  <option value="STADIUM">Stadium</option>
                  <option value="MATCH">Match</option>
                  <option value="RETRO">Retro</option>
                </select>
              </div>
               <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">ID Categoría</label>
                <input type="text" required value={formData.categoryId} onChange={(e) => setFormData({...formData, categoryId: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white font-mono text-xs focus:border-[#00d2d3] outline-none" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#121212] border border-white/5 p-6 rounded-xl flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-full aspect-square bg-black/30 rounded-lg border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden relative">
              {formData.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
              ) : (
                <div className="text-gray-600 flex flex-col items-center">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-xs">Sin imagen</span>
                </div>
              )}
            </div>
            <div className="w-full text-left">
              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">URL de la Imagen</label>
              <input type="url" placeholder="https://..." value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-[#00d2d3] outline-none" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#00d2d3] hover:bg-[#00b5b6] text-black font-black uppercase py-4 rounded-xl shadow-[0_0_20px_rgba(0,210,211,0.2)] transition-all flex items-center justify-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {loading ? "Guardando..." : "Guardar Producto"}
          </button>
          
          {error && <p className="text-red-500 text-xs text-center">{error}</p>}
        </div>
      </form>
    </div>
  );
}