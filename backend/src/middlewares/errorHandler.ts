// backend/src/middlewares/errorHandler.ts
import type { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Zod validation errors
  if (err?.name === 'ZodError') {
    return res.status(400).json({ error: err.flatten() });
  }

  // Prisma unique constraint (slug duplicado, SKU duplicado)
  if (err?.code === 'P2002') {
    return res.status(409).json({
      error: 'Unique constraint failed',
      meta: err?.meta,
    });
  }

  // Errores no esperados
  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Internal Server Error' });
}
