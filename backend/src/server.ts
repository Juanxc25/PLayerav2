// backend/src/server.ts
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from './lib/prisma.js';
import { decodeCursor, encodeCursor } from './lib/pagination.js';


const app = express();

/* ------------------------ Seguridad / middlewares ------------------------ */
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: corsOrigin, credentials: true }));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

/* -------------------------------- Healthz -------------------------------- */
app.get('/healthz', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: 'up' });
  } catch {
    res.status(500).json({ ok: false, db: 'down' });
  }
});

/* ------------------------------ Zod Schemas ------------------------------ */
const JerseyStyleEnum = z.enum(['HOME', 'AWAY', 'THIRD', 'GK', 'SPECIAL']);
const AudienceEnum = z.enum(['HOMBRE', 'MUJER', 'NINO']);
const SleeveEnum = z.enum(['SHORT', 'LONG']);

const ProductBody = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  description: z.string().optional().default(''),
  brand: z.string().optional().nullable(),
  jerseyStyle: JerseyStyleEnum,
  authentic: z.boolean().optional().default(false),
  clubId: z.string().uuid(),
  seasonId: z.string().uuid(),
  imageUrl: z.string().url().optional(), // si quieres crear 1 imagen inicial
});

const VariantBody = z.object({
  productId: z.string().uuid(),
  sku: z.string().min(4),
  size: z.string().min(1), // "S" | "M" | "L" | "XL"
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

const ListQuery = z.object({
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

/* ----------------------------- Catálogo (GET) ---------------------------- */
// Lista productos con filtros y paginación por cursor
app.get('/api/v1/products', async (req, res) => {
  // 1) Validar query
  const parsed = ListQuery.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const {
    club,
    season,
    style,
    size,
    audience,
    sleeve,
    minPrice,
    maxPrice,
    limit,
    cursor,
    inStock,
  } = parsed.data;

  // 2) Construir filtros de nivel producto
  const productWhere: any = {};
  if (club) productWhere.club = { slug: club };
  if (season) productWhere.season = { code: season };
  if (style) productWhere.jerseyStyle = style;

  // 3) Filtros de variante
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

  // Base where
  let where: any = { ...productWhere };
  if (Object.keys(variantFilters).length > 0) {
    where.variants = { some: variantFilters };
  }

  // 4) Paginación por cursor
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

  // 5) include de variants filtrados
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

  // 6) Construir nextCursor
  let nextCursor: string | null = null;
  let data = items;

  if (items.length > limit) {
    const last = items[limit - 1];
    data = items.slice(0, limit);
    nextCursor = encodeCursor({ createdAt: last.createdAt.toISOString(), id: last.id });
  }

  return res.json({
    items: data,
    pagination: {
      nextCursor,
      hasMore: items.length > limit,
      count: data.length,
      limit,
    },
  });
});


// Detalle por slug
app.get('/api/v1/products/:slug', async (req, res) => {
  const { slug } = req.params;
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
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

/* ------------------------------- Catálogo (POST) ------------------------------- */
// Crear producto (modelo fútbol) — SIN categoryId
app.post('/api/v1/products', async (req, res) => {
  const parsed = ProductBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { name, slug, description, brand, jerseyStyle, authentic, clubId, seasonId, imageUrl } =
    parsed.data;

  try {
    const created = await prisma.product.create({
      data: {
        name,
        slug,
        description: description ?? '',
        brand: brand ?? null,
        jerseyStyle,
        authentic: authentic ?? false,
        clubId,
        seasonId,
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
    return res.status(201).json(created);
  } catch (e: any) {
    // P2002: unique constraint (p. ej., slug ya existe)
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Unique constraint failed', meta: e?.meta });
    }
    return res.status(400).json({ error: e?.message ?? 'Create product failed' });
  }
});

// Crear variante
app.post('/api/v1/variants', async (req, res) => {
  const parsed = VariantBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }
  try {
    const v = await prisma.productVariant.create({ data: parsed.data });
    return res.status(201).json(v);
  } catch (e: any) {
    if (e?.code === 'P2002') {
      return res.status(409).json({ error: 'Unique constraint failed', meta: e?.meta });
    }
    return res.status(400).json({ error: e?.message ?? 'Create variant failed' });
  }
});

/* ----------------------- Utilidades para obtener IDs ---------------------- */
// Útiles para el front/POST: listar clubs y seasons
app.get('/api/v1/clubs', async (_req, res) => {
  const clubs = await prisma.club.findMany({
    select: { id: true, name: true, slug: true, leagueId: true },
    orderBy: { name: 'asc' },
  });
  res.json(clubs);
});

app.get('/api/v1/seasons', async (_req, res) => {
  const seasons = await prisma.season.findMany({
    select: { id: true, code: true, startYear: true, endYear: true },
    orderBy: { startYear: 'desc' },
  });
  res.json(seasons);
});

/* -------------------------- Error Handler Global ------------------------- */
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // Zod validation errors
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: err.flatten() });
  }
  // Prisma unique constraint (slug duplicado, SKU duplicado)
  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'Unique constraint failed', meta: err?.meta });
  }
  // Errores no esperados
  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Internal Server Error' });
});

/* ---------------------------------- 404 ---------------------------------- */
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

/* --------------------------------- Server -------------------------------- */
const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
