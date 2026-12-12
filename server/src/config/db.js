import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

let localMongo = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is missing');

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
    return;
  } catch (err) {
    if (process.env.NODE_ENV === 'production') throw err;
    console.warn('Primary MongoDB connection failed:', err.message);
    console.warn('Starting local persistent MongoDB fallback in server/.mongo-data ...');
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const dbPath = path.resolve(__dirname, '../../.mongo-data');
  fs.mkdirSync(dbPath, { recursive: true });

  localMongo = await MongoMemoryServer.create({
    instance: {
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  await mongoose.connect(localMongo.getUri('malabak'));
  console.log('Local persistent MongoDB connected at', dbPath);
}

/**
 * اتصال واحد متكرر الاستخدام للبيئات اللي بتشتغل كدالة (Vercel serverless).
 * بيرجع نفس نسخة mongoose اللي الموديلات مستخدمها.
 */
export async function connectOnce() {
  if (mongoose.connection.readyState === 1) return;
  if (!globalThis.__malabakDbPromise) {
    globalThis.__malabakDbPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 5,
      })
      .catch((err) => {
        globalThis.__malabakDbPromise = null;
        throw err;
      });
  }
  await globalThis.__malabakDbPromise;
}

process.on('SIGINT', async () => {
  await mongoose.disconnect().catch(() => {});
  if (localMongo) await localMongo.stop().catch(() => {});
  process.exit(0);
});
