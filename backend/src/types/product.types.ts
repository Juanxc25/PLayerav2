// backend/src/types/product.types.ts
import type { Product, ProductVariant, ProductImage, Club, Season, JerseyStyle, Audience, Sleeve } from '@prisma/client';

// Tipo para producto con relaciones
export type ProductWithRelations = Product & {
  images: ProductImage[];
  variants: ProductVariant[];
  club: { id: string; name: string; slug: string };
  season: { id: string; code: string; startYear: number; endYear: number };
};

// DTOs para filtros de lista
export interface ListProductFilters {
  club?: string;
  season?: string;
  style?: string;
  size?: string;
  audience?: string;
  sleeve?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  limit: number;
  cursor?: string;
}

// Respuesta paginada
export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    nextCursor: string | null;
    hasMore: boolean;
    count: number;
    limit: number;
  };
}

// DTO para crear producto
export interface CreateProductDTO {
  name: string;
  slug: string;
  description?: string;
  brand?: string | null;
  jerseyStyle: JerseyStyle;  // ← Cambiado de string a JerseyStyle
  authentic?: boolean;
  clubId: string;
  seasonId: string;
  imageUrl?: string;
}

// DTO para crear variante (CORREGIDO)
export interface CreateVariantDTO {
  productId: string;
  sku: string;
  size: string;
  audience: Audience;  // ← Cambiado de string a Audience
  sleeve: Sleeve;      // ← Cambiado de string a Sleeve
  hasLeaguePatch?: boolean;
  hasChampionsPatch?: boolean;
  allowsNameNumber?: boolean;
  priceCents: number;
  compareAtPriceCents?: number | null;
  costCents: number;
  currency?: string;
  stock?: number;
  weightGrams?: number | null;
}
