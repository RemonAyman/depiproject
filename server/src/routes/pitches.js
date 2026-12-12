import { Router } from 'express';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import { protect, ownerOnly } from '../middleware/auth.js';

const router = Router();

function normalizePitchSize(size = '5v5') {
  const s = String(size);
  if (s.includes('5')) return '5v5';
  if (s.includes('7')) return '7v7';
  if (s.includes('8')) return '8v8';
  if (s.includes('11')) return '11v11';
  return ['5v5', '7v7', '8v8', '11v11'].includes(s) ? s : '5v5';
}

function serializePitch(p) {
  const obj = typeof p.toObject === 'function' ? p.toObject() : p;
  const ownerObj = obj.owner && typeof obj.owner === 'object' && obj.owner._id ? obj.owner : null;
  return {
    ...obj,
    id: String(obj._id),
    ownerId: ownerObj ? String(ownerObj._id) : obj.owner ? String(obj.owner) : null,
    ownerName: ownerObj?.name || '',
    ownerPhone: obj.ownerPhone || ownerObj?.phone || '',
  };
}

router.get('/', async (req, res) => {
  const q = {};
  if (req.query.governorate && req.query.governorate !== 'all' && req.query.governorate !== 'الكل') {
    q.governorate = req.query.governorate;
  }
  if (req.query.district) q.district = new RegExp(String(req.query.district), 'i');
  if (req.query.pitchSize) q.pitchSize = req.query.pitchSize;
  if (req.query.turfType) q.turfType = req.query.turfType;
  if (req.query.maxPrice) q.pricePerHour = { $lte: Number(req.query.maxPrice) };
  if (req.query.ownerId) q.owner = req.query.ownerId;

  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Number(req.query.pageSize) || 100);
  const [items, total] = await Promise.all([
    Pitch.find(q)
      .populate('owner', 'name phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
    Pitch.countDocuments(q),
  ]);

  res.json({
    items: items.map(serializePitch),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
});

router.get('/mine', protect, ownerOnly, async (req, res) => {
  const items = await Pitch.find({ owner: req.user._id })
    .populate('owner', 'name phone')
    .sort({ createdAt: -1 });
  res.json(items.map(serializePitch));
});

router.get('/:id', async (req, res) => {
  const p = await Pitch.findById(req.params.id).populate('owner', 'name phone');
  if (!p) return res.status(404).json({ message: 'الملعب غير موجود' });
  res.json(serializePitch(p));
});

router.post('/', protect, ownerOnly, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const governorate = String(req.body.governorate || req.user.city || 'القاهرة').trim();
  const district = String(req.body.district || req.body.area || '').trim();
  const address = String(req.body.address || req.body.area || req.user.address || district || 'غير محدد').trim();
  const ownerPhone = String(req.body.ownerPhone || req.user.phone || '').trim();
  const pitchSize = normalizePitchSize(req.body.pitchSize || req.body.size || '5v5');
  const pricePerHour = Number(req.body.pricePerHour ?? req.body.basePrice ?? 300);

  if (!name) {
    return res.status(400).json({ message: 'اسم الملعب مطلوب' });
  }
  if (!ownerPhone) {
    return res.status(400).json({ message: 'رقم هاتف صاحب الملعب لاستلام التحويلات مطلوب' });
  }
  if (!Number.isFinite(pricePerHour) || pricePerHour < 50) {
    return res.status(400).json({ message: 'سعر الساعة غير صالح' });
  }

  const formats = Array.isArray(req.body.formats) && req.body.formats.length
    ? req.body.formats.map(normalizePitchSize)
    : [pitchSize];

  const created = await Pitch.create({
    name,
    governorate,
    district: district || governorate,
    address,
    pitchSize,
    formats,
    pricePerHour,
    surface: String(req.body.surface || 'نجيل صناعي احترافي').trim(),
    floodlights: String(req.body.floodlights || 'كشافات LED ليلية').trim(),
    amenities: Array.isArray(req.body.amenities) ? req.body.amenities : ['غرف ملابس', 'إضاءة ليلية'],
    mapUrl: String(req.body.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(address + ' ' + governorate)}`),
    turfType: req.body.turfType || 'artificial',
    imageUrl: req.body.imageUrl || '',
    ownerPhone,
    owner: req.user._id,
  });

  const populated = await Pitch.findById(created._id).populate('owner', 'name phone');
  res.status(201).json(serializePitch(populated));
});

router.patch('/:id', protect, ownerOnly, async (req, res) => {
  const pitch = await Pitch.findById(req.params.id);
  if (!pitch) return res.status(404).json({ message: 'الملعب غير موجود' });
  if (String(pitch.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بتعديل ملعب لا تملكه' });
  }

  if (req.body.name !== undefined) pitch.name = String(req.body.name).trim() || pitch.name;
  if (req.body.governorate !== undefined) pitch.governorate = String(req.body.governorate).trim() || pitch.governorate;
  if (req.body.district !== undefined || req.body.area !== undefined) {
    const val = String(req.body.district ?? req.body.area).trim();
    if (val) {
      pitch.district = val;
      pitch.address = String(req.body.address || val).trim();
    }
  }
  if (req.body.address !== undefined) pitch.address = String(req.body.address).trim() || pitch.address;
  if (req.body.pricePerHour !== undefined || req.body.basePrice !== undefined) {
    const nextPrice = Number(req.body.pricePerHour ?? req.body.basePrice);
    if (Number.isFinite(nextPrice) && nextPrice >= 50) pitch.pricePerHour = nextPrice;
  }
  if (req.body.pitchSize !== undefined || req.body.size !== undefined) {
    pitch.pitchSize = normalizePitchSize(req.body.pitchSize ?? req.body.size);
    if (!pitch.formats.includes(pitch.pitchSize)) {
      pitch.formats = [pitch.pitchSize, ...pitch.formats];
    }
  }
  if (req.body.ownerPhone !== undefined) {
    const nextPhone = String(req.body.ownerPhone).trim();
    if (!nextPhone) return res.status(400).json({ message: 'رقم الهاتف لا يمكن أن يكون فارغاً' });
    pitch.ownerPhone = nextPhone;
    if (req.body.syncSlotsPhone !== false) {
      await Slot.updateMany(
        { pitch: pitch._id, status: { $ne: 'booked' } },
        { $set: { ownerPhone: nextPhone } }
      );
    }
  }

  await pitch.save();
  const populated = await Pitch.findById(pitch._id).populate('owner', 'name phone');
  res.json(serializePitch(populated));
});

router.delete('/:id', protect, ownerOnly, async (req, res) => {
  const pitch = await Pitch.findById(req.params.id);
  if (!pitch) return res.status(404).json({ message: 'الملعب غير موجود' });
  if (String(pitch.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بحذف ملعب لا تملكه' });
  }
  const hasBookedSlot = await Slot.exists({ pitch: pitch._id, status: 'booked' });
  if (hasBookedSlot) {
    return res.status(409).json({ message: 'لا يمكن حذف ملعب لديه مواعيد محجوزة حالياً' });
  }
  await Slot.deleteMany({ pitch: pitch._id });
  await pitch.deleteOne();
  res.json({ success: true });
});

export default router;
