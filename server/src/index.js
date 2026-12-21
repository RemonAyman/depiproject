import 'express-async-errors';
import { pathToFileURL } from 'node:url';
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import { ensureSeedData } from './config/seed.js';
import authRoutes from './routes/auth.js';
import pitchRoutes from './routes/pitches.js';
import slotRoutes from './routes/slots.js';
import bookingRoutes from './routes/bookings.js';
import resourceRoutes from './routes/resources.js';
import splitRoutes from './routes/split.js';
import maintenanceRoutes from './routes/maintenance.js';
import adminRoutes from './routes/admin.js';

export function createApp() {
  const app = express();
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: process.env.CLIENT_URL?.split(',') || 'http://localhost:5173',
    })
  );
  app.use(express.json({ limit: '3mb' }));
  app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), authRoutes);
  app.use('/api/pitches', pitchRoutes);
  app.use('/api/slots', slotRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/data', resourceRoutes);
  app.use('/api/split', splitRoutes);
  app.use('/api/maintenance', maintenanceRoutes);
  app.use('/api/admin', adminRoutes);
  app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Malabak API' }));
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'خطأ داخلي في الخادم' });
  });
  return app;
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const app = createApp();
  const PORT = process.env.PORT || 5000;
  await connectDB();
  await ensureSeedData();
  app.listen(PORT, () => console.log(`Malabak API running on http://localhost:${PORT}`));
}
