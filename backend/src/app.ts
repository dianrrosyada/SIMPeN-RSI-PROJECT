import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import apiRouter from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

const app = express();

// Dokumentasi API: http://localhost:3000/docs
// Dipasang sebelum helmet agar CSP bawaan helmet tidak mengganggu Swagger UI.
app.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, { swaggerOptions: { persistAuthorization: true } }),
);
app.get('/docs.json', (_req, res) => res.json(swaggerSpec));

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/', (_req, res) =>
  res.json({ name: 'SIMPeN API', version: '1.0.0', docs: '/docs', base_url: '/api/v1' }),
);

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
