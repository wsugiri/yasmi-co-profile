import { Router } from 'express';
import publicRoutes from './public.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();

/* 100% MySQL Public & Webhook Routes */
router.use(publicRoutes);

/* 100% MySQL Protected /admin CMS Routes (JWT + 3-Role RBAC) */
router.use(adminRoutes);

export default router;
