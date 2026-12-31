import { Router } from 'express';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import { protect, ownerOnly } from '../middleware/auth.js';
import { calculateHourlyPrice, loadPricingRulesByOwner } from '../utils/ownerPricing.js';

const router = Router();

/**
 * توحيد كتابة الاسم العربي عشان «مدينه نصر» و«مدينة نصر» يبقوا منطقة واحدة:
 * ة/ه في آخر الكلمة، ى/ي في آخرها، وأ/إ/آ → ا، ومسافات زيادة بتتشال.
 */
export function normalizeArabicName(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ه(?=\s|$)/g, 'ة')
    .replace(/ى(?=\s|$)/g, 'ي');
}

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

// ساعات بنعرض بيها السعر الحقيقي لكل ملعب (نفس ساعات تشغيل المواعيد)
const SAMPLE_HOURS = [10, 14, 18, 20, 22];

/**
 * بضيف السعر الحقيقي اللي اللاعب هيدفعه: سعر الملعب بعد قواعد التسعير الديناميكي
 * بتاعة صاحب الملعب — نفس الرقم اللي بيظهر في مودال الحجز وفي لوحة صاحب الملعب.
 */
function withRealPrices(pitch, rules) {
  const obj = serializePitch(pitch);
  const base = Number(obj.pricePerHour) > 0 ? Number(obj.pricePerHour) : 300;
  const priceSamples = SAMPLE_HOURS.map((hour) => ({
    hour,
    price: calculateHourlyPrice(base, hour, rules).hourlyPrice,
  }));
  const values = priceSamples.map((sample) => sample.price);
  return {
    ...obj,
    basePrice: base,
    priceFrom: Math.min(...values),
    priceTo: Math.max(...values),
    priceSamples,
  };
}

async function attachRealPrices(rows) {
  const list = rows.map((row) => (typeof row.toObject === 'function' ? row.toObject() : row));
  const ownerIdOf = (row) => String(row.owner?._id || row.owner || '');
  const rulesByOwner = await loadPricingRulesByOwner(list.map(ownerIdOf));
  return list.map((row) =>
    withRealPrices(row, rulesByOwner.get(ownerIdOf(row)))
  );
}

// بحث عربي متسامح: أ/ا/إ، ة/ه، ى/ي — عشان «مدينه نصر» تلاقي «مدينة نصر»
const ARABIC_LOOSE = {
  'ا': '[اأإآ]',
  'أ': '[اأإآ]',
  'إ': '[اأإآ]',
  'آ': '[اأإآ]',
  'ه': '[هة]',
  'ة': '[هة]',
  'ى': '[ىي]',
  'ي': '[ىي]',
};

function looseRegex(value) {
  if (value === undefined || value === null || Array.isArray(value)) return null;
  const text = String(value).trim();
  if (!text) return null;
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = escaped.replace(/[اأإآهةىي]/g, (ch) => ARABIC_LOOSE[ch]);
  return new RegExp(pattern, 'i');
}

const SORT_OPTIONS = {
  price_asc: { pricePerHour: 1, createdAt: -1 },
  price_desc: { pricePerHour: -1, createdAt: -1 },
  rating_desc: { rating: -1, createdAt: -1 },
  name_asc: { name: 1 },
};

// خيارات الفلاتر بتيجي من الداتا الحقيقية مش من ليستة ثابتة
router.get('/filters', async (req, res) => {
  const rows = await Pitch.find({}).select('governorate district pricePerHour').lean();
  // الهجاءات المختلفة لنفس الاسم بتتوحّد في خيار واحد (بنجمع عدد كل هجاء ونعرض الأشهر)
  const collapse = (values) => {
    const groups = new Map();
    for (const raw of values) {
      const value = String(raw || '').trim();
      if (!value) continue;
      const key = normalizeArabicName(value);
      const group = groups.get(key) || { counts: new Map(), total: 0 };
      group.counts.set(value, (group.counts.get(value) || 0) + 1);
      group.total += 1;
      groups.set(key, group);
    }
    return [...groups.values()]
      .map((group) => {
        let best = '';
        let bestCount = -1;
        for (const [label, count] of group.counts.entries()) {
          if (count > bestCount || (count === bestCount && label.length > best.length)) {
            best = label;
            bestCount = count;
          }
        }
        return { label: best, total: group.total };
      })
      .sort((a, b) => a.label.localeCompare(b.label, 'ar'))
      .map((entry) => entry.label);
  };

  const governorates = collapse(rows.map((r) => r.governorate));
  const districts = collapse(rows.map((r) => r.district));

  // مناطق كل محافظة من الملاعب الحقيقية: لما اللاعب يختار محافظة تظهر مناطقها بس
  const governorateByKey = new Map(
    governorates.map((label) => [normalizeArabicName(label), label])
  );
  const districtsByGovernorate = {};
  for (const label of governorates) districtsByGovernorate[label] = [];
  for (const row of rows) {
    const governorateLabel = governorateByKey.get(normalizeArabicName(row.governorate));
    const district = String(row.district || '').trim();
    if (!governorateLabel || !district) continue;
    districtsByGovernorate[governorateLabel].push(district);
  }
  for (const label of Object.keys(districtsByGovernorate)) {
    districtsByGovernorate[label] = collapse(districtsByGovernorate[label]);
  }

  const prices = rows.map((r) => Number(r.pricePerHour) || 0).filter((n) => n > 0);
  res.json({
    governorates,
    districts,
    districtsByGovernorate,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
  });
});

router.get('/', async (req, res) => {
  const q = {};
  const and = [];

  if (req.query.governorate && req.query.governorate !== 'all' && req.query.governorate !== 'الكل') {
    q.governorate = req.query.governorate;
  }

  const districtRe = looseRegex(req.query.district);
  if (districtRe) q.district = districtRe;

  if (req.query.pitchSize) {
    // بعض الملاعب مسجلة بـ pitchSize وبعضها بـ formats
    and.push({ $or: [{ pitchSize: req.query.pitchSize }, { formats: req.query.pitchSize }] });
  }
  if (req.query.turfType) q.turfType = req.query.turfType;

  const minPrice = Number(req.query.minPrice);
  const maxPrice = Number(req.query.maxPrice);
  if (Number.isFinite(minPrice) || Number.isFinite(maxPrice)) {
    q.pricePerHour = {};
    if (Number.isFinite(minPrice)) q.pricePerHour.$gte = minPrice;
    if (Number.isFinite(maxPrice)) q.pricePerHour.$lte = maxPrice;
  }

  const searchRe = looseRegex(req.query.q);
  if (searchRe) {
    and.push({
      $or: [
        { name: searchRe },
        { district: searchRe },
        { address: searchRe },
        { governorate: searchRe },
      ],
    });
  }

  // الفلترة بالتاريخ: الملاعب اللي عندها مواعيد فاضية في اليوم ده
  if (req.query.date) {
    const pitchIds = await Slot.distinct('pitch', {
      dateStr: String(req.query.date),
      status: { $ne: 'booked' },
    });
    and.push({ _id: { $in: pitchIds } });
  }

  if (and.length) q.$and = and;
  if (req.query.ownerId) q.owner = req.query.ownerId;

  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Number(req.query.pageSize) || 100);
  const sort = SORT_OPTIONS[req.query.sort] || { createdAt: -1 };

  const [items, total] = await Promise.all([
    Pitch.find(q)
      .populate('owner', 'name phone')
      .sort(sort)
      .skip((page - 1) * pageSize)
      .limit(pageSize),
    Pitch.countDocuments(q),
  ]);

  res.json({
    items: await attachRealPrices(items),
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
  res.json(await attachRealPrices(items));
});

router.get('/:id', async (req, res) => {
  const p = await Pitch.findById(req.params.id).populate('owner', 'name phone');
  if (!p) return res.status(404).json({ message: 'الملعب غير موجود' });
  const [withPrices] = await attachRealPrices([p]);
  res.json(withPrices);
});

router.post('/', protect, ownerOnly, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const governorate = String(req.body.governorate || req.user.city || 'القاهرة').trim();
  const district = normalizeArabicName(req.body.district || req.body.area || '');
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
  const [withPrices] = await attachRealPrices([populated]);
  res.status(201).json(withPrices);
});

router.patch('/:id', protect, ownerOnly, async (req, res) => {
  const pitch = await Pitch.findById(req.params.id);
  if (!pitch) return res.status(404).json({ message: 'الملعب غير موجود' });
  if (String(pitch.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بتعديل ملعب لا تملكه' });
  }

  if (req.body.name !== undefined) pitch.name = String(req.body.name).trim() || pitch.name;
  if (req.body.governorate !== undefined) {
    pitch.governorate = String(req.body.governorate).trim() || pitch.governorate;
  }
  if (req.body.district !== undefined || req.body.area !== undefined) {
    const val = normalizeArabicName(req.body.district ?? req.body.area);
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
  const [withPrices] = await attachRealPrices([populated]);
  res.json(withPrices);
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
