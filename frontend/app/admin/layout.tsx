import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0b0b0c] text-white font-sans flex">
      {/* 1. BARRA LATERAL FIJA */}
      <AdminSidebar />

      {/* 2. CONTENIDO PRINCIPAL (Variable) */}
      {/* ml-64 empuja el contenido para no quedar debajo del sidebar */}
      <main className="flex-1 ml-64 p-8">
        {children}
      </main>
    </div>
  );
}