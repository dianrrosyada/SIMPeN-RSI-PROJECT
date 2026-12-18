import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';

import authRouter from './auth';
import accountRouter from './account';
import usersRouter from './users';

// Endpoint modul data.
import productsRouter from './products';
import salesRouter from './sales';
import suppliesRouter from './supplies';
import priceHistoriesRouter from './priceHistories';
import reportsRouter from './reports';
import auditLogsRouter from './auditLogs';
import notaRouter from './nota';

const router = Router();

// --- User management (sudah jadi) ---
router.use('/auth', authRouter);
router.use('/account', accountRouter);
router.use('/users', usersRouter);

// --- Modul data ---
// Hak akses per peran: lihat config/roles.ts
router.use('/products', authenticate, productsRouter);
router.use('/sales', authenticate, salesRouter);
router.use('/supplies', authenticate, suppliesRouter);
router.use('/price-histories', authenticate, priceHistoriesRouter);
router.use('/reports', authenticate, reportsRouter);
router.use('/audit-logs', authenticate, auditLogsRouter);
router.use('/nota', authenticate, notaRouter);

export default router;
