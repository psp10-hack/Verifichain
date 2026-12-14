import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import issuerRoutes from './routes/issuerRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import verifyRoutes from './routes/verifyRoutes.js';
import institutionRoutes from './routes/institutionRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const allowed = new Set([
          env.corsOrigin,
          'http://localhost:43123',
          'http://127.0.0.1:43123',
        ]);
        if (allowed.has(origin)) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(morgan('dev'));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        service: 'verifichain-api',
        hint: 'Open the web app at http://localhost:43123 — API routes are under /api/*',
      },
    });
  });

  app.get('/api/health', async (_req, res) => {
    const data = { status: 'ok', service: 'verifichain-api' };
    if (env.nodeEnv === 'development') {
      const { User } = await import('./models/User.js');
      const { Institution } = await import('./models/Institution.js');
      const { Certificate } = await import('./models/Certificate.js');
      const { AuditLog } = await import('./models/AuditLog.js');
      data.database = {
        name: 'verifichain',
        collections: {
          users: await User.countDocuments(),
          institutions: await Institution.countDocuments(),
          certificates: await Certificate.countDocuments(),
          auditlogs: await AuditLog.countDocuments(),
        },
      };
      data.demoLogin =
        'admin@verifichain.demo / ChangeMe!123 (run npm run seed if counts are 0)';
      data.mongoPluginHint = 'MongoDB plugin: mongodb://127.0.0.1:27017 → database verifichain';
    }
    res.json({ success: true, data });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/issuer', issuerRoutes);
  app.use('/api/student', studentRoutes);
  app.use('/api/verify', verifyRoutes);
  app.use('/api/institutions', institutionRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  app.use(errorHandler);
  return app;
}