// backend/src/repositories/product.repository.ts
import { prisma } from '../lib/prisma.js';
import { decodeCursor, encodeCursor } from '../lib/pagination.js';
import type {
  ProductWithRelations,
  ListProductFilters,
  PaginatedResponse,
  CreateProductDTO,
  CreateVariantDTO,
} from '../types/product.types.js';

export class ProductRepository {
  async findMany(
    filters: ListProductFilters
  ): Promise<PaginatedResponse<ProductWithRelations>> {
    const {
      club,
      season,
      style,
      size,
      audience,
      sleeve,
      minPrice,
      maxPrice,
      inStock,
      limit,
      cursor,
    } = filters;

    const productWhere: any = {};
    if (club) productWhere.club = { slug: club };
    if (season) productWhere.season = { code: season };
    if (style) productWhere.jerseyStyle = style;

    const variantFilters: any = {};
    if (size) variantFilters.size = size;
    if (audience) variantFilters.audience = audience;
    if (sleeve) variantFilters.sleeve = sleeve;
    if (minPrice !== undefined || maxPrice !== undefined) {
      variantFilters.priceCents = {};
      if (minPrice !== undefined) variantFilters.priceCents.gte = minPrice;
      if (maxPrice !== undefined) variantFilters.priceCents.lte = maxPrice;
    }

    const showOnlyInStock = inStock === true;
    if (Object.keys(variantFilters).length > 0 || showOnlyInStock) {
      variantFilters.stock = { gt: 0 };
    }

    let where: any = { ...productWhere };
    if (Object.keys(variantFilters).length > 0) {
      where.variants = { some: variantFilters };
    }

    const decoded = decodeCursor(cursor);
    if (decoded) {
      where = {
        AND: [
          where,
          {
            OR: [
              { createdAt: { lt: new Date(decoded.createdAt) } },
              {
                AND: [
                  { createdAt: new Date(decoded.createdAt) },
                  { id: { lt: decoded.id } },
                ],
              },
            ],
          },
        ],
      };
    }

    const orderBy = [{ createdAt: 'desc' as const }, { id: 'desc' as const }];
    const take = limit + 1;

    const variantsInclude =
      Object.keys(variantFilters).length > 0 ? { where: variantFilters } : true;

    const items = await prisma.product.findMany({
      where,
      include: {
        images: true,
        variants: variantsInclude,
        club: { select: { id: true, name: true, slug: true } },
        season: { select: { id: true, code: true, startYear: true, endYear: true } },
      },
      orderBy,
      take,
    });

    let nextCursor: string | null = null;
    let data = items;

    if (items.length > limit) {
      const last = items[limit - 1];
      data = items.slice(0, limit);
      nextCursor = encodeCursor({
        createdAt: last.createdAt.toISOString(),
        id: last.id,
      });
    }

    return {
      items: data as ProductWithRelations[],
      pagination: {
        nextCursor,
        hasMore: items.length > limit,
        count: data.length,
        limit,
      },
    };
  }

  async findBySlug(slug: string): Promise<ProductWithRelations | null> {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        images: true,
        variants: true,
        club: { select: { id: true, name: true, slug: true } },
        season: { select: { id: true, code: true, startYear: true, endYear: true } },
        tags: { include: { tag: true } },
      },
    });

    return product as ProductWithRelations | null;
  }

  async create(data: CreateProductDTO) {
    const { imageUrl, ...productData } = data;

    return await prisma.product.create({
      data: {
        ...productData,
        images: imageUrl
          ? { create: [{ url: imageUrl, width: 900, height: 1200, sortOrder: 0 }] }
          : undefined,
      },
      include: {
        images: true,
        club: { select: { id: true, name: true, slug: true } },
        season: { select: { id: true, code: true } },
      },
    });
  }

  async createVariant(data: CreateVariantDTO) {
    return await prisma.productVariant.create({
      data,
    });
  }
}
