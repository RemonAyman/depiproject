import { Router } from 'express';
import mongoose from 'mongoose';
import Resource from '../models/Resource.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';
import { nowInAppTz } from '../utils/pricing.js';

const router = Router();

// نفس الصفوف التجريبية القديمة اللي اتزرعت قبل كده — بتتشال من أي نتيجة
const DEMO_PAYMENT_IDS = new Set(['qMg9Rt4BFIfn', 'QtuzJEosuteW', 'YAKLkY5mzQHt']);
const DEMO_LOBBY_IDS = new Set(['l1', 'l2', 'buZDHuXu']);

const userKey = (user) =>
  `me-${String(user?.email || user?.phone || 'user').toLowerCase()}`;

function idQuery(id) {
  const or = [{ 'data.id': String(id) }];
  if (mongoose.isValidObjectId(id)) or.push({ _id: id });
  return or;
}

// روابط الدفع بتتفتح لأي حد معاه الرابط، فمش بنرجّع غير اللي محتاجه الصفحة
function publicPayment(payment, context = {}) {
  return {
    id: payment.id,
    playerName: payment.playerName,
    amount: payment.amount,
    status: payment.status,
    method: payment.method || null,
    paidAt: payment.paidAt || null,
    pitchName: context.pitchName || '',
    date: context.date || '',
    time: context.time || '',
  };
}

async function bookingContext(bookingId) {
  if (!bookingId) return {};
  if (mongoose.isValidObjectId(bookingId)) {
    const b = await Booking.findById(bookingId).populate('pitch', 'name');
    if (b) {
      return {
        pitchName: b.fieldName || b.pitch?.name || 'ملعب',
        date: b.date,
        time: b.time,
      };
    }
  }
  return {};
}

// ===== رابط الدفع (عام: شغال من غير تسجيل دخول) =====
router.get('/pay/:token', async (req, res) => {
  const token = String(req.params.token || '');
  if (!token || DEMO_PAYMENT_IDS.has(token)) {
    return res.status(404).json({ message: 'الرابط ده مش صالح' });
  }
  const doc = await Resource.findOne({ collection: 'payments', $or: idQuery(token) });
  if (!doc || !doc.data) return res.status(404).json({ message: 'الرابط ده مش صالح' });

  const split = doc.data.splitId
    ? await Resource.findOne({ collection: 'splits', $or: idQuery(doc.data.splitId) })
    : null;
  const context = await bookingContext(split?.data?.bookingId);

  res.json(publicPayment(doc.data, context));
});

// الدفع تجريبي — مفيش فلوس حقيقية بتتخصم، بس الحالة بتتغير لـ«دفع»
router.post('/pay/:token/pay', async (req, res) => {
  const token = String(req.params.token || '');
  if (!token || DEMO_PAYMENT_IDS.has(token)) {
    return res.status(404).json({ message: 'الرابط ده مش صالح' });
  }
  const doc = await Resource.findOne({ collection: 'payments', $or: idQuery(token) });
  if (!doc || !doc.data) return res.status(404).json({ message: 'الرابط ده مش صالح' });

  const method = String(req.body?.method || '').trim();

  if (doc.data.status !== 'paid') {
    doc.data = {
      ...doc.data,
      status: 'paid',
      method: method || doc.data.method || null,
      paidAt: new Date().toISOString(),
    };
    doc.markModified('data');
    await doc.save();
  }

  const split = doc.data.splitId
    ? await Resource.findOne({ collection: 'splits', $or: idQuery(doc.data.splitId) })
    : null;
  const context = await bookingContext(split?.data?.bookingId);

  res.json(publicPayment(doc.data, context));
});

// ===== اللوبيهات (مشتركة بين كل المستخدمين) =====
function lobbyRow(doc) {
  return { ...doc.data, _id: String(doc._id) };
}

router.get('/lobbies', protect, async (req, res) => {
  const docs = await Resource.find({ collection: 'lobbies' }).sort({ createdAt: 1 });
  // مباريات عدّت خلاص مش بتتعرض في اللوبيهات المفتوحة
  const today = nowInAppTz().dateStr;
  let rows = docs
    .map(lobbyRow)
    .filter((row) => row && row.__demo !== true && !DEMO_LOBBY_IDS.has(String(row.id)))
    .filter((row) => !row.date || String(row.date) >= today);

  if (req.query.bookingId) {
    rows = rows.filter((row) => String(row.bookingId) === String(req.query.bookingId));
  }
  res.json(rows);
});

router.get('/lobbies/:id', protect, async (req, res) => {
  const doc = await Resource.findOne({ collection: 'lobbies', $or: idQuery(req.params.id) });
  if (!doc || DEMO_LOBBY_IDS.has(String(doc.data?.id))) {
    return res.status(404).json({ message: 'اللوبي ده مش موجود' });
  }
  res.json(lobbyRow(doc));
});

router.post('/lobbies/:id/join', protect, async (req, res) => {
  const doc = await Resource.findOne({ collection: 'lobbies', $or: idQuery(req.params.id) });
  if (!doc || DEMO_LOBBY_IDS.has(String(doc.data?.id))) {
    return res.status(404).json({ message: 'اللوبي ده مش موجود' });
  }

  const me = userKey(req.user);
  const lobby = doc.data || {};
  const players = Array.isArray(lobby.players) ? lobby.players : [];

  if (String(lobby.organizerId) === me) {
    return res.status(400).json({ message: 'انت منظم اللوبي ده أصلاً' });
  }
  if (players.includes(me)) {
    return res.status(400).json({ message: 'انت منضم للوبي ده بالفعل' });
  }
  if (players.length >= Number(lobby.capacity || 0)) {
    return res.status(400).json({ message: 'للأسف اللوبي اتملى' });
  }

  doc.data = { ...lobby, players: [...players, me] };
  doc.markModified('data');
  await doc.save();
  res.json(lobbyRow(doc));
});

export default router;
