import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from './lib/prisma.js';
import { corsOptions } from './lib/corsConfig.js';
import productRoutes from './routes/product.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { env } from './lib/env.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

/* ------------------------ Seguridad / middlewares ------------------------ */
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-site' },
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true,
  crossOriginOpenerPolicy: { policy: 'same-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  hsts: process.env.NODE_ENV === 'production' ? {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  } : false,
  contentSecurityPolicy: false,
}));

// Límite aumentado para imágenes
app.use(express.json({ limit: '10mb' })); 
app.use(morgan('dev'));
app.use(cors({ origin: true, credentials: true })); 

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

/* ========================================================================
   RUTAS DE PRODUCTOS (CRUD)
   ======================================================================== */

// 1. GET: LISTA CON PAGINACIÓN Y FILTROS
app.get('/api/v1/products', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Filtros
    const clubSlug = req.query.club as string | undefined;
    const tagSlug = req.query.tag as string | undefined;

    const where: any = {};
    if (clubSlug) where.club = { slug: clubSlug };
    if (tagSlug) where.tags = { some: { tag: { slug: tagSlug } } };

    const totalCount = await prisma.product.count({ where });

    const products = await prisma.product.findMany({
      where,
      skip: skip,
      take: limit,
      include: { images: true, category: true, variants: true, tags: true },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = products.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      imageUrl: p.images[0]?.url || null,
      price: p.variants[0] ? p.variants[0].priceCents / 100 : 0,
      compareAtPrice: p.variants[0]?.compareAtPriceCents ? p.variants[0].compareAtPriceCents / 100 : null,
      stock: p.variants[0]?.stock || 0,
      brand: p.brand || "Oficial",
      category: p.category
    }));

    res.json({ 
      items: formatted,
      pagination: { total: totalCount, page: page, totalPages: Math.ceil(totalCount / limit) }
    });
  } catch (e) {
    console.error("Error GET:", e);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

const ProductSchema = z.object({
  name: z.string(),
  slug: z.string(),
  description: z.string().optional(),
  price: z.number(),
  imageUrl: z.string().optional(),
  brand: z.string().optional(),
  gender: z.string().optional(),
  type: z.string().optional(),
  categoryId: z.string().optional(),
  compareAtPrice: z.number().optional().nullable(),
  clubId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
});

// 2. GET SINGLE
app.get('/api/v1/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true, tags: true }
    });
    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });

    const formatted = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      brand: product.brand,
      categoryId: product.categoryId,
      imageUrl: product.images[0]?.url || "",
      price: product.variants[0] ? product.variants[0].priceCents / 100 : 0,
      compareAtPrice: product.variants[0]?.compareAtPriceCents ? product.variants[0].compareAtPriceCents / 100 : null,
      gender: product.variants[0]?.audience || "HOMBRE",
      type: "STADIUM",
      clubId: product.clubId,
      tagIds: product.tags.map(t => t.tagId)
    };
    res.json(formatted);
  } catch (e) {
    res.status(500).json({ error: 'Error al cargar producto' });
  }
});

// 3. POST: CREAR
app.post('/api/v1/products', async (req, res) => {
  try {
    const body = ProductSchema.parse(req.body);
    let validCategoryId = body.categoryId;
    if (!validCategoryId || validCategoryId.length < 10) {
      let defaultCat = await prisma.category.findFirst({ where: { slug: 'general' } });
      if (!defaultCat) defaultCat = await prisma.category.create({ data: { name: 'General', slug: 'general' } });
      validCategoryId = defaultCat.id;
    }

    const newProduct = await prisma.product.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description || "",
        brand: body.brand,
        categoryId: validCategoryId!,
        clubId: body.clubId || null,
        images: body.imageUrl ? { create: { url: body.imageUrl, sortOrder: 1 } } : undefined,
        variants: {
          create: {
            priceCents: Math.round(body.price * 100),
            compareAtPriceCents: body.compareAtPrice ? Math.round(body.compareAtPrice * 100) : null,
            stock: 50,
            sku: `${body.slug}-${Date.now()}`,
            size: "Unitalla",
            audience: body.gender as any 
          }
        },
        tags: body.tagIds && body.tagIds.length > 0 ? {
          create: body.tagIds.map(tagId => ({ tagId }))
        } : undefined
      }
    });
    res.status(201).json(newProduct);
  } catch (error: any) {
    console.error("Error POST Product:", error);
    if (error.code === 'P2002') return res.status(400).json({ error: "Slug duplicado" });
    res.status(500).json({ error: error.message });
  }
});

// 4. PUT: ACTUALIZAR
app.put('/api/v1/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const body = ProductSchema.parse(req.body);
    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: body.name,
          slug: body.slug,
          description: body.description,
          brand: body.brand,
          categoryId: body.categoryId,
          clubId: body.clubId || null
        }
      });

      if (body.tagIds) {
        await tx.productTag.deleteMany({ where: { productId: id } });
        if (body.tagIds.length > 0) {
          await tx.productTag.createMany({
            data: body.tagIds.map(tagId => ({ productId: id, tagId }))
          });
        }
      }

      const variants = await tx.productVariant.findMany({ where: { productId: id } });
      if (variants.length > 0) {
        await tx.productVariant.update({
          where: { id: variants[0].id },
          data: {
            priceCents: Math.round(body.price * 100),
            compareAtPriceCents: body.compareAtPrice ? Math.round(body.compareAtPrice * 100) : null,
            audience: body.gender as any
          }
        });
      }

      if (body.imageUrl) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.create({ data: { productId: id, url: body.imageUrl, sortOrder: 1 } });
      }
    });
    res.json({ success: true });
  } catch (e) {
    console.error("Error PUT:", e);
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

// 5. DELETE
app.delete('/api/v1/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.product.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

/* ========================================================================
   RUTAS DE TAGS (ETIQUETAS / ESTILOS)
   ======================================================================== */
app.get('/api/v1/tags', async (_req, res) => {
  try {
    const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } });
    res.json(tags);
  } catch (e) { res.status(500).json({ error: 'Error al obtener tags' }); }
});

app.post('/api/v1/tags', async (req, res) => {
  try {
    const { name, slug } = req.body;
    const newTag = await prisma.tag.create({ data: { name, slug } });
    res.json(newTag);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'Slug en uso' });
    res.status(500).json({ error: 'Error al crear tag' });
  }
});

app.put('/api/v1/tags/:id', async (req, res) => {
  const { id } = req.params;
  const { name, slug } = req.body;
  try {
    const updated = await prisma.tag.update({ where: { id }, data: { name, slug } });
    res.json(updated);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'Slug en uso' });
    res.status(500).json({ error: 'Error al actualizar tag' });
  }
});

app.delete('/api/v1/tags/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.tag.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'No se puede eliminar (en uso)' });
  }
});

/* ========================================================================
   RUTAS DE CLUBES (EQUIPOS)
   ======================================================================== */
// 1. GET
app.get('/api/v1/clubs', async (_req, res) => {
  const clubs = await prisma.club.findMany({
    select: { id: true, name: true, slug: true, leagueId: true, league: true },
    orderBy: { name: 'asc' },
  });
  res.json(clubs);
});

// 2. POST: Crear Club
app.post('/api/v1/clubs', async (req, res) => {
  try {
    const { name, slug } = req.body;
    if (!name || !slug) return res.status(400).json({ error: "Nombre y slug requeridos" });

    // Buscamos una liga por defecto para asignarle (ya que es obligatorio en BD)
    // Si no hay ligas, crea una general
    let defaultLeague = await prisma.league.findFirst();
    if (!defaultLeague) {
        defaultLeague = await prisma.league.create({
            data: { name: 'General', slug: 'general' }
        });
    }

    const newClub = await prisma.club.create({
      data: { name, slug, leagueId: defaultLeague.id }
    });
    res.json(newClub);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'El slug ya existe' });
    console.error("Error creando club:", e);
    res.status(500).json({ error: 'Error al crear club' });
  }
});

// 3. PUT: Editar Club
app.put('/api/v1/clubs/:id', async (req, res) => {
  const { id } = req.params;
  const { name, slug } = req.body;
  try {
    const updated = await prisma.club.update({ where: { id }, data: { name, slug } });
    res.json(updated);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'El slug ya existe' });
    res.status(500).json({ error: 'Error al actualizar club' });
  }
});

// 4. DELETE: Borrar Club
app.delete('/api/v1/clubs/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.club.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'No se puede eliminar (tiene productos asociados)' });
  }
});

// 1. GET: Obtener todas
app.get('/api/v1/leagues', async (_req, res) => {
  try {
    const leagues = await prisma.league.findMany({ orderBy: { name: 'asc' } });
    res.json(leagues);
  } catch (e) {
    res.status(500).json({ error: 'Error al obtener ligas' });
  }
});

// 2. POST: Crear Liga
app.post('/api/v1/leagues', async (req, res) => {
  try {
    const { name, slug, country } = req.body;
    if (!name || !slug) return res.status(400).json({ error: "Nombre y slug requeridos" });

    const newLeague = await prisma.league.create({
      data: { name, slug, country }
    });
    res.json(newLeague);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'El slug ya existe' });
    res.status(500).json({ error: 'Error al crear liga' });
  }
});

// 3. PUT: Editar Liga
app.put('/api/v1/leagues/:id', async (req, res) => {
  const { id } = req.params;
  const { name, slug, country } = req.body;
  try {
    const updated = await prisma.league.update({
      where: { id },
      data: { name, slug, country }
    });
    res.json(updated);
  } catch (e: any) {
    if (e.code === 'P2002') return res.status(400).json({ error: 'El slug ya existe' });
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

// 4. DELETE: Borrar Liga
app.delete('/api/v1/leagues/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.league.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'No se puede eliminar (tiene clubes asociados)' });
  }
});


/* --------------------------------- OTRAS RUTAS -------------------------------- */
app.use('/api/v1', productRoutes);
app.use('/api/v1', adminRoutes);
app.use('/api/v1/auth', authRoutes);

app.use(errorHandler);
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(env.PORT, () => {
  console.log(`API running on http://localhost:${env.PORT}`);
});