import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env.js';
import authRoutes      from './routes/auth.routes.js';
import pricesRoutes    from './routes/prices.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import alertsRoutes    from './routes/alerts.routes.js';
import refsRoutes      from './routes/refs.routes.js';
import { errorHandler } from './middleware/error.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.webOrigin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
app.use(rateLimit({ windowMs: 60_000, max: 240 }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/v1/auth',      authRoutes);
app.use('/api/v1/prices',    pricesRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/alerts',    alertsRoutes);
app.use('/api/v1',           refsRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

export default app;
