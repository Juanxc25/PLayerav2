import { ProductRepository } from '../repositories/product.repository.js';
import type {
  ListProductFilters,
  PaginatedResponse,
  ProductWithRelations,
  CreateProductDTO,
  CreateVariantDTO,
} from '../types/product.types.js';

export class ProductService {
  private repository: ProductRepository;

  constructor(repository: ProductRepository) {
    this.repository = repository;
  }

  /**
   * Lista productos con filtros y paginación
   */
  async listProducts(
    filters: ListProductFilters
  ): Promise<PaginatedResponse<ProductWithRelations>> {
    // Aquí puedes agregar validaciones de negocio adicionales
    // Por ejemplo: restricciones según el usuario, transformaciones, etc.
    
    return await this.repository.findMany(filters);
  }

  /**
   * Obtiene un producto por slug
   */
  async getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
    if (!slug || slug.trim().length === 0) {
      throw new Error('Slug is required');
    }

    return await this.repository.findBySlug(slug);
  }

  /**
   * Crea un nuevo producto
   */
  async createProduct(data: CreateProductDTO) {
    // Validaciones de negocio adicionales
    // Por ejemplo: verificar que el club y season existen, normalizar datos, etc.
    
    // Normalizar slug (asegurar lowercase)
    const normalizedData = {
      ...data,
      slug: data.slug.toLowerCase(),
      description: data.description || '',
    };

    return await this.repository.create(normalizedData);
  }
  

async createVariant(data: CreateVariantDTO) {
    return await this.repository.createVariant(data);
  }
  /**
   * Busca productos por término de búsqueda
   * (Lo implementaremos después en TAREA 4)
   */
  async searchProducts(query: string): Promise<ProductWithRelations[]> {
    // TODO: Implementar búsqueda full-text
    throw new Error('Search not implemented yet');
  }
}

