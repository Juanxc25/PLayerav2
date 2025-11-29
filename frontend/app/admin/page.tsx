import { DollarSign, Package, ShoppingCart, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      
      {/* CABECERA */}
      <div>
        <h1 className="text-3xl font-black uppercase italic tracking-tight text-white">Dashboard</h1>
        <p className="text-gray-400">Resumen de tu tienda.</p>
      </div>

      {/* TARJETAS DE ESTADÍSTICAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Tarjeta 1 */}
        <div className="bg-[#121212] border border-white/5 p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 text-sm font-bold uppercase">Ingresos Totales</h3>
              <DollarSign className="w-5 h-5 text-[#00d2d3]" />
            </div>
            <p className="text-3xl font-black text-white">$0.00</p>
        </div>

        {/* Tarjeta 2 */}
        <div className="bg-[#121212] border border-white/5 p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 text-sm font-bold uppercase">Ventas Hoy</h3>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-3xl font-black text-white">0</p>
        </div>

        {/* Tarjeta 3 */}
        <div className="bg-[#121212] border border-white/5 p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 text-sm font-bold uppercase">Órdenes</h3>
              <ShoppingCart className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-3xl font-black text-white">0</p>
        </div>

        {/* Tarjeta 4 */}
        <div className="bg-[#121212] border border-white/5 p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-400 text-sm font-bold uppercase">Productos</h3>
              <Package className="w-5 h-5 text-orange-400" />
            </div>
            <p className="text-3xl font-black text-white">0</p>
        </div>
      </div>

      {/* ÁREA DE RELLENO */}
      <div className="h-96 bg-[#121212] border border-white/5 rounded-xl flex items-center justify-center text-gray-500">
        Gráficos de rendimiento (Próximamente)
      </div>

    </div>
  );
}