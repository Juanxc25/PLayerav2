const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '');

if (!API_BASE_URL) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL is required to fetch products.');
}

export interface ProductImage {
  id: string;
  url: string;
  width?: number | null;
  height?: number | null;
  sortOrder?: number | null;
}

export interface ProductVariant {
  id: string;
  sku: string;
  priceCents: number;
  currency: string;
  stock: number;
  color?: string | null;
  size?: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: ProductImage[];
  variants: ProductVariant[];
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/products`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`Failed to load products: ${response.status} ${response.statusText}`);
  }

  return response.json();
}
