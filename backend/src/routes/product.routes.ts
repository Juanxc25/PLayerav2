// backend/src/routes/product.routes.ts
import { Router } from 'express';
import { ProductController } from '../controllers/product.controller.js';
import { ProductService } from '../services/product.service.js';
import { ProductRepository } from '../repositories/product.repository.js';
import { requireAuth } from '../middlewares/requireAuth.js';

// Instanciar las capas (Dependency Injection manual)
const repository = new ProductRepository();
const service = new ProductService(repository);
const controller = new ProductController(service);

// Crear router
const router = Router();

// Definir rutas de productos
router.get('/products', controller.listProducts);
router.get('/products/:slug', controller.getProductBySlug);
router.post('/products', requireAuth, controller.createProduct);


// Ruta de variantes
router.post('/variants', controller.createVariant);

export default router;
