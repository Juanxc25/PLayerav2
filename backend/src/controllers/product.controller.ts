// backend/src/controllers/product.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service.js';
import {
  ListQuerySchema,
  CreateProductSchema,
  CreateVariantSchema, 
} from '../validators/product.validator.js';

export class ProductController {
  private service: ProductService;

  constructor(service: ProductService) {
    this.service = service;
  }

  /**
   * GET /api/v1/products - Lista productos con filtros
   */
  listProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = ListQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
      }

      const result = await this.service.listProducts(parsed.data);

      return res.json(result);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/products/:slug - Obtiene producto por slug
   */
  getProductBySlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { slug } = req.params;

      const product = await this.service.getProductBySlug(slug);

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      return res.json(product);
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/v1/products - Crea un nuevo producto
   */
  createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = CreateProductSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
      }

      const created = await this.service.createProduct(parsed.data);

      return res.status(201).json(created);
    } catch (error: any) {
      if (error?.code === 'P2002') {
        return res.status(409).json({
          error: 'Unique constraint failed',
          meta: error?.meta,
        });
      }
      next(error);
    }
  };

  /**
   * POST /api/v1/variants - Crea una nueva variante
   */
  createVariant = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = CreateVariantSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
      }

      const created = await this.service.createVariant(parsed.data);

      return res.status(201).json(created);
    } catch (error: any) {
      if (error?.code === 'P2002') {
        return res.status(409).json({
          error: 'Unique constraint failed',
          meta: error?.meta,
        });
      }
      next(error);
    }
  };
}  
