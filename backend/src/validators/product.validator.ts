// backend/src/validators/product.validator.ts
import { z } from 'zod';

// Enums (los que ya tienes en server.ts)
export const JerseyStyleEnum = z.enum(['HOME', 'AWAY', 'THIRD', 'GK', 'SPECIAL']);
export const AudienceEnum = z.enum(['HOMBRE', 'MUJER', 'NINO']);
export const SleeveEnum = z.enum(['SHORT', 'LONG']);

// Schema para listar productos (GET con filtros)
export const ListQuerySchema = z.object({
  club: z.string().min(1).optional(),
  season: z.string().min(1).optional(),
  style: JerseyStyleEnum.optional(),
  size: z.string().min(1).optional(),
  audience: AudienceEnum.optional(),
  sleeve: SleeveEnum.optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  cursor: z.string().optional(),
  inStock: z.coerce.boolean().optional(),
});

// Schema para crear producto (POST)
export const CreateProductSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  description: z.string().optional().default(''),
  brand: z.string().optional().nullable(),
  jerseyStyle: JerseyStyleEnum,
  authentic: z.boolean().optional().default(false),
  clubId: z.string().uuid(),
  seasonId: z.string().uuid(),
  imageUrl: z.string().url().optional(),
});

// Schema para crear variante (POST)
export const CreateVariantSchema = z.object({
  productId: z.string().uuid(),
  sku: z.string().min(4),
  size: z.string().min(1),
  audience: AudienceEnum,
  sleeve: SleeveEnum,
  hasLeaguePatch: z.boolean().optional().default(false),
  hasChampionsPatch: z.boolean().optional().default(false),
  allowsNameNumber: z.boolean().optional().default(false),
  priceCents: z.number().int().positive(),
  compareAtPriceCents: z.number().int().positive().optional().nullable(),
  costCents: z.number().int().positive(),
  currency: z.string().default('MXN'),
  stock: z.number().int().nonnegative().default(0),
  weightGrams: z.number().int().positive().optional().nullable(),
});

// Tipos inferidos de los schemas
export type ListQueryInput = z.infer<typeof ListQuerySchema>;
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type CreateVariantInput = z.infer<typeof CreateVariantSchema>;
