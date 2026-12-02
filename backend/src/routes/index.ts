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

const router = Router();

// --- User management (sudah jadi) ---
router.use('/auth', authRouter);
router.use('/account', accountRouter);
router.use('/users', usersRouter);

// --- Modul data ---
// Baca: semua peran · Tulis: SUPERADMIN & ADMIN (lihat config/roles.ts)
router.use('/products', authenticate, productsRouter);
router.use('/sales', authenticate, salesRouter);
router.use('/supplies', authenticate, suppliesRouter);
router.use('/price-histories', authenticate, priceHistoriesRouter);
router.use('/reports', authenticate, reportsRouter);

export default router;
