// backend/src/server.ts
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { prisma } from './lib/prisma.js';
import productRoutes from './routes/product.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';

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

/* --------------------------------- Routes -------------------------------- */
// Rutas de productos y variantes (refactorizadas)
app.use('/api/v1', productRoutes);

// Rutas de utilidades (clubs y seasons - sin refactorizar todavía)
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

/* --------------------------------- Server -------------------------------- */
const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
