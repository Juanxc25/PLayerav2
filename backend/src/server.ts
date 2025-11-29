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
   RUTAS CRUD COMPLETAS (GET, POST, PUT, DELETE)
   ======================================================================== */

// 1. GET: LISTA CON PAGINACIÓN
app.get('/api/v1/products', async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const totalCount = await prisma.product.count();

    const products = await prisma.product.findMany({
      skip: skip,
      take: limit,
      include: { 
        images: true, 
        category: true,
        variants: true 
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = products.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      imageUrl: p.images[0]?.url || null,
      price: p.variants[0] ? p.variants[0].priceCents / 100 : 0,
      stock: p.variants[0]?.stock || 0,
      brand: p.brand || "Oficial",
      category: p.category
    }));

    res.json({ 
      items: formatted,
      pagination: {
        total: totalCount,
        page: page,
        totalPages: Math.ceil(totalCount / limit)
      }
    });

  } catch (e) {
    console.error("Error GET:", e);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// SCHEMA VALIDACIÓN (Usado en POST y PUT)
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
  compareAtPrice: z.number().optional().nullable()
});

// 2. GET SINGLE: OBTENER UN PRODUCTO (PARA EDITAR)
app.get('/api/v1/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true }
    });

    if (!product) return res.status(404).json({ error: 'Producto no encontrado' });

    // Formateamos para que el formulario lo entienda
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
      type: "STADIUM" // Valor por defecto
    };

    res.json(formatted);
  } catch (e) {
    res.status(500).json({ error: 'Error al cargar producto' });
  }
});

// 3. POST: CREAR PRODUCTO
app.post('/api/v1/products', async (req, res) => {
  try {
    const body = ProductSchema.parse(req.body);

    let validCategoryId = body.categoryId;
    const isUUID = body.categoryId && body.categoryId.length > 30;

    if (!isUUID) {
      let defaultCat = await prisma.category.findFirst({ where: { slug: 'general' } });
      if (!defaultCat) {
        defaultCat = await prisma.category.create({
          data: { name: 'General', slug: 'general' }
        });
      }
      validCategoryId = defaultCat.id;
    }

    const newProduct = await prisma.product.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description || "",
        brand: body.brand,
        categoryId: validCategoryId!,
        
        images: body.imageUrl ? {
          create: { url: body.imageUrl, sortOrder: 1 }
        } : undefined,

        variants: {
          create: {
            priceCents: Math.round(body.price * 100),
            compareAtPriceCents: body.compareAtPrice ? Math.round(body.compareAtPrice * 100) : null,
            stock: 50,
            sku: `${body.slug}-${Date.now()}`,
            size: "Unitalla",
            audience: body.gender as any 
          }
        }
      }
    });

    console.log("✅ Producto creado:", newProduct.name);
    res.status(201).json(newProduct);

  } catch (error: any) {
    console.error("❌ Error POST:", error);
    if (error.code === 'P2002') return res.status(400).json({ error: "Slug duplicado" });
    res.status(500).json({ error: error.message });
  }
});

// 4. PUT: ACTUALIZAR PRODUCTO
app.put('/api/v1/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const body = ProductSchema.parse(req.body);

    // Actualizar datos base
    await prisma.product.update({
      where: { id },
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        brand: body.brand,
        categoryId: body.categoryId && body.categoryId.length > 30 ? body.categoryId : undefined
      }
    });

    // Actualizar Variante (Precio)
    const variants = await prisma.productVariant.findMany({ where: { productId: id } });
    if (variants.length > 0) {
      await prisma.productVariant.update({
        where: { id: variants[0].id },
        data: {
          priceCents: Math.round(body.price * 100),
          compareAtPriceCents: body.compareAtPrice ? Math.round(body.compareAtPrice * 100) : null,
          audience: body.gender as any
        }
      });
    }

    // Actualizar Imagen (Si cambió)
    if (body.imageUrl) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      await prisma.productImage.create({
        data: { productId: id, url: body.imageUrl, sortOrder: 1 }
      });
    }

    res.json({ success: true });
  } catch (e) {
    console.error("Error PUT:", e);
    res.status(500).json({ error: 'Error al actualizar' });
  }
});

// 5. DELETE: ELIMINAR PRODUCTO
app.delete('/api/v1/products/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Al borrar el producto, se borran variantes e imágenes por el 'onDelete: Cascade' del schema
    await prisma.product.delete({ where: { id } });
    res.json({ success: true });
  } catch (e) {
    console.error("Error DELETE:", e);
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

/* --------------------------------- RUTAS AUXILIARES -------------------------------- */
// Rutas antiguas (clubs, seasons, etc.)
// NOTA: 'productRoutes' queda debajo para no interferir con nuestra lógica nueva
app.use('/api/v1', productRoutes);
app.use('/api/v1', adminRoutes);
app.use('/api/v1/auth', authRoutes);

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
app.use(errorHandler);

/* ---------------------------------- 404 ---------------------------------- */
app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(env.PORT, () => {
  console.log(`API running on http://localhost:${env.PORT}`);
});