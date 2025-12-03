"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ShoppingBag, Package, Users, Settings, LogOut, Tag, Shield, Trophy } from "lucide-react";


const MENU_ITEMS = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { name: "Productos", icon: ShoppingBag, path: "/admin/products" },
  { name: "Órdenes", icon: Package, path: "/admin/orders" },
  { name: "Clientes", icon: Users, path: "/admin/customers" },
  { name: "Ajustes", icon: Settings, path: "/admin/settings" },
  { name: "Estilos / Tags", icon: Tag, path: "/admin/tags" },
  { name: "Equipos / Clubes", icon: Shield, path: "/admin/clubs" },
  { name: "Ligas / Competiciones", icon: Trophy, path: "/admin/leagues" },
];

const AdminSidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#121212] border-r border-white/10 flex flex-col h-screen fixed left-0 top-0">
      
      {/* LOGO ADMIN */}
      <div className="h-20 flex items-center px-8 border-b border-white/5">
        <span className="text-xl font-black italic tracking-tighter text-white">
          ADMIN<span className="text-[#00d2d3]">RAW</span>
        </span>
      </div>

      {/* MENÚ DE NAVEGACIÓN */}
      <nav className="flex-1 py-6 px-4 space-y-2">
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link 
              key={item.path} 
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${
                isActive 
                  ? "bg-[#00d2d3] text-black shadow-[0_0_15px_rgba(0,210,211,0.3)]" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* BOTÓN SALIR */}
      <div className="p-4 border-t border-white/5">
        <button className="flex items-center gap-3 px-4 py-3 w-full text-red-500 hover:bg-red-500/10 rounded-lg transition-colors text-sm font-bold">
          <LogOut className="w-5 h-5" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;