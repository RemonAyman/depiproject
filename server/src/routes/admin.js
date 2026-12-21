import { Router } from 'express';
import Booking from '../models/Booking.js';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import User from '../models/User.js';
import Resource from '../models/Resource.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(protect, adminOnly);

const publicUser = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  role: u.role,
  fieldName: u.fieldName || '',
  city: u.city || '',
  createdAt: u.createdAt,
});

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// نظرة عامة على المنصة
router.get('/stats', async (req, res) => {
  const [users, players, owners, pitches, slots, bookings, activeBookings, cancelledBookings, collected] =
    await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'player' }),
      User.countDocuments({ role: 'owner' }),
      Pitch.countDocuments({}),
      Slot.countDocuments({}),
      Booking.countDocuments({}),
      Booking.countDocuments({ status: { $in: ['confirmed', 'pending', 'pending_deposit'] } }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$price' }, deposits: { $sum: '$depositPaid' } } },
      ]),
    ]);

  res.json({
    users,
    players,
    owners,
    admins: await User.countDocuments({ role: 'admin' }),
    pitches,
    slots,
    bookings,
    activeBookings,
    cancelledBookings,
    totalValue: collected?.[0]?.total || 0,
    collectedDeposits: collected?.[0]?.deposits || 0,
  });
});

// المستخدمون
router.get('/users', async (req, res) => {
  const q = {};
  const search = String(req.query.q || '').trim();
  if (search) {
    const re = new RegExp(escapeRegex(search), 'i');
    q.$or = [{ name: re }, { email: re }, { phone: re }];
  }
  if (['player', 'owner', 'admin'].includes(req.query.role)) q.role = req.query.role;

  const rows = await User.find(q).sort({ createdAt: -1 }).limit(200);
  res.json(rows.map(publicUser));
});

// تغيير نوع حساب (لاعب / صاحب ملعب / إدارة)
router.patch('/users/:id', async (req, res) => {
  const role = String(req.body?.role || '');
  if (!['player', 'owner', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'نوع الحساب غير صحيح' });
  }
  if (String(req.params.id) === String(req.user._id) && role !== 'admin') {
    return res.status(400).json({ message: 'مينفعش تشيل صلاحية الإدارة من حسابك انت' });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'المستخدم غير موجود' });
  user.role = role;
  await user.save();
  res.json(publicUser(user));
});

// الملاعب
router.get('/pitches', async (req, res) => {
  const rows = await Pitch.find({}).populate('owner', 'name email phone').sort({ createdAt: -1 }).limit(200);
  res.json(
    rows.map((p) => ({
      id: String(p._id),
      name: p.name,
      governorate: p.governorate,
      district: p.district,
      address: p.address,
      pricePerHour: p.pricePerHour,
      ownerName: p.owner?.name || '',
      ownerEmail: p.owner?.email || '',
      ownerPhone: p.ownerPhone || p.owner?.phone || '',
      createdAt: p.createdAt,
    }))
  );
});

// الحجوزات
router.get('/bookings', async (req, res) => {
  const q = {};
  if (['confirmed', 'pending', 'pending_deposit', 'cancelled', 'completed'].includes(req.query.status)) {
    q.status = req.query.status;
  }
  const search = String(req.query.q || '').trim();
  if (search) {
    const re = new RegExp(escapeRegex(search), 'i');
    q.$or = [{ bookingCode: re }, { fieldName: re }, { playerName: re }, { playerEmail: re }, { playerPhone: re }];
  }

  const rows = await Booking.find(q).sort({ createdAt: -1 }).limit(200);
  res.json(
    rows.map((b) => ({
      id: String(b._id),
      bookingCode: b.bookingCode || `BK-${String(b._id).slice(-6).toUpperCase()}`,
      fieldName: b.fieldName || '',
      date: b.date,
      time: b.time,
      price: b.price,
      depositPaid: b.depositPaid,
      status: b.status,
      playerName: b.playerName || '',
      playerEmail: b.playerEmail || '',
      playerPhone: b.playerPhone || '',
      ownerName: b.ownerName || '',
      paymentMethod: b.paymentMethod || 'transfer',
      createdAt: b.createdAt,
    }))
  );
});

// تصحيح اسم العميل على حجز (إدارة المنصة بس)
router.patch('/bookings/:id', async (req, res) => {
  const playerName = req.body?.playerName !== undefined ? String(req.body.playerName).trim() : undefined;
  if (playerName === undefined) {
    return res.status(400).json({ message: 'مفيش بيانات للتعديل' });
  }
  if (!playerName) return res.status(400).json({ message: 'اسم العميل مينفعش يكون فاضي' });

  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'الحجز غير موجود' });

  const before = booking.playerName;
  booking.playerName = playerName;
  await booking.save();
  res.json({
    id: String(booking._id),
    bookingCode: booking.bookingCode || '',
    playerNameBefore: before,
    playerName: booking.playerName,
  });
});

// إدارة المنصة تقدر تلغي أي حجز
router.patch('/bookings/:id/status', async (req, res) => {
  const status = String(req.body?.status || '');
  if (!['confirmed', 'pending_deposit', 'cancelled', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'حالة الحجز غير صالحة' });
  }
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'الحجز غير موجود' });
  booking.status = status;
  await booking.save();
  if (status === 'cancelled' && booking.slot) {
    await Slot.findByIdAndUpdate(booking.slot, { status: 'available', bookedByUserId: null });
  }
  res.json({ id: String(booking._id), status: booking.status });
});

export default router;
