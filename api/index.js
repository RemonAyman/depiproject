/**
 * نقطة دخول الـ API على Vercel (Serverless Function).
 * نفس تطبيق Express اللي في server/src، بس بيتنفذ كدالة بدل سيرفر دائم.
 */
import { createApp } from '../server/src/index.js';
import { connectOnce } from '../server/src/config/db.js';
import { ensureSeedData } from '../server/src/config/seed.js';

const app = createApp();

let dbReady = null;

async function ensureDb() {
  await connectOnce();
  if (!dbReady) {
    dbReady = ensureSeedData().catch((err) => {
      dbReady = null;
      throw err;
    });
  }
  await dbReady;
}

function sendJson(res, status, payload) {
  if (typeof res.status === 'function') {
    res.status(status).json(payload);
    return;
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req, res) {
  // الفيرسل بيبعت المسار الأصلي في __path وقت الـ rewrite، بنرجّعه زي ما كان
  try {
    const parsed = new URL(req.url || '/', 'http://localhost');
    const originalPath = parsed.searchParams.get('__path');
    if (originalPath && originalPath.startsWith('/')) {
      parsed.searchParams.delete('__path');
      const rest = parsed.searchParams.toString();
      req.url = originalPath + (rest ? `?${rest}` : '');
      // لو الاستضافة حطت query جاهز على الطلب، نشيله عشان إكسبرس يقرأ الرابط الجديد بعد التنضيف
      if (Object.prototype.hasOwnProperty.call(req, 'query')) delete req.query;
    }
  } catch {
    /* ignore malformed url */
  }

  try {
    await ensureDb();
  } catch (err) {
    console.error('DB connection failed:', err?.message);
    sendJson(res, 503, { message: 'تعذر الاتصال بقاعدة البيانات، جرّب تاني بعد شوية' });
    return;
  }

  return app(req, res);
}
