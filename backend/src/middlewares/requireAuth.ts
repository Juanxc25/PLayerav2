// src/middlewares/requireAuth.ts
import { type Request, Response, NextFunction } from 'express';
import { verifyToken } from '../lib/auth.js';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. No hay token.' });
  }

  if (!verifyToken(token)) {
    return res.status(403).json({ error: 'Token inválido o expirado.' });
  }

  next();
};
