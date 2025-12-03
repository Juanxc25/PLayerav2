import Link from "next/link";

interface ProductCardProps {
  product: any;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  // Calculamos si es oferta
  const isSale = product.compareAtPrice && product.compareAtPrice > product.price;
  
  return (
    <Link href={`/product/${product.id}`} className="group cursor-pointer block">
      {/* 1. IMAGEN DEL PRODUCTO */}
      <div className="aspect-square w-full bg-[#f5f5f5] mb-4 relative overflow-hidden">
        {/* Etiqueta de Estado (Izquierda Superior) */}
        {/* Aquí podrías poner lógica para "Lo Nuevo" o "Agotado" */}
        
        {/* Imagen */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={product.imageUrl} 
          alt={product.name}
          className="w-full h-full object-cover object-center mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
        />
      </div>

      {/* 2. INFORMACIÓN (Debajo de la imagen) */}
      <div className="space-y-1">
        
        {/* Etiqueta de Estado (Texto Naranja/Rojo estilo Nike) */}
        {isSale ? (
           <p className="text-[#d9534f] text-sm font-medium">Oferta</p>
        ) : (
           <p className="text-[#9e3500] text-sm font-medium">Lo nuevo</p>
        )}

        {/* Título */}
        <h3 className="text-black font-medium text-base leading-tight">
          {product.name}
        </h3>

        {/* Categoría / Subtítulo */}
        <p className="text-gray-500 text-sm">
          {product.category?.name || "Jersey de fútbol"}
        </p>
        
        {/* Precio */}
        <div className="pt-2 flex items-center gap-2">
           <span className="text-black font-medium text-base">${product.price.toLocaleString()}</span>
           {isSale && (
              <span className="text-gray-400 line-through text-sm">
                ${product.compareAtPrice}
              </span>
           )}
        </div>
      </div>
    </Link>
  );
};