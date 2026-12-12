import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import Booking from '../models/Booking.js';
import Resource from '../models/Resource.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{10,15}$/;

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  fieldName: u.fieldName,
  city: u.city,
  address: u.address,
});

const tokenFor = (u) =>
  jwt.sign({ sub: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const phone = String(req.body.phone || '').replace(/[\s-]/g, '').trim();
  const role = req.body.role || 'player';
  const fieldName = String(req.body.fieldName || '').trim();
  const city = String(req.body.city || '').trim();
  const address = String(req.body.address || '').trim();

  if (!name || !email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ message: 'أدخل الاسم وبريداً إلكترونياً صحيحاً' });
  }
  if (!phone || !PHONE_RE.test(phone)) {
    return res.status(400).json({
      message: 'أدخل رقم موبايل صحيح (10 إلى 15 رقماً، مثل 010xxxxxxxx)',
    });
  }
  if (!password || password.length < 8) {
    return res.status(400).json({ message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' });
  }
  if (!['player', 'owner'].includes(role)) {
    return res.status(400).json({ message: 'نوع الحساب غير صحيح' });
  }
  if (role === 'owner' && (!fieldName || !city || !address)) {
    return res.status(400).json({
      message: 'أدخل اسم الملعب والمحافظة والعنوان لحساب صاحب الملعب',
    });
  }

  if (await User.exists({ email })) {
    return res.status(409).json({ message: 'هذا البريد الإلكتروني مسجل بالفعل' });
  }

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    phone,
    role,
    fieldName: role === 'owner' ? fieldName : '',
    city: role === 'owner' ? city : '',
    address: role === 'owner' ? address : '',
  });

  // Auto-create initial pitch for new owners so it appears immediately in their dashboard
  if (role === 'owner' && fieldName) {
    await Pitch.create({
      name: fieldName,
      governorate: city || 'القاهرة',
      district: address || city || 'غير محدد',
      address: address || city || 'غير محدد',
      pitchSize: '5v5',
      formats: ['5v5'],
      pricePerHour: Number(req.body.pricePerHour) || 350,
      ownerPhone: phone,
      owner: user._id,
    });
  }

  res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    return res.status(400).json({ message: 'أدخل البريد الإلكتروني وكلمة المرور' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
  }

  res.json({ token: tokenFor(user), user: publicUser(user) });
});

router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

// مسح الحساب نهائيًا — لازم كلمة المرور الحالية، وبيتمسح معاه كل اللي بتاعه
router.delete('/me', protect, async (req, res) => {
  const password = String(req.body?.password || '');
  if (!password) return res.status(400).json({ message: 'اكتب كلمة المرور لتأكيد مسح الحساب' });
  const account = await User.findById(req.user._id).select('+password');
  if (!account) return res.status(401).json({ message: 'الحساب غير موجود' });
  const matches = await bcrypt.compare(password, account.password);
  if (!matches) return res.status(400).json({ message: 'كلمة المرور غير صحيحة' });

  const userId = req.user._id;
  await Booking.deleteMany({ $or: [{ player: userId }, { playerEmail: req.user.email }] });
  await Resource.deleteMany({ user: userId });
  await Slot.deleteMany({ owner: userId });
  await Pitch.deleteMany({ owner: userId });
  await User.deleteOne({ _id: userId });

  res.json({ deleted: true });
});

export default router;
