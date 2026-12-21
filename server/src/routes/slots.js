import { Router } from 'express';
import Slot from '../models/Slot.js';
import Pitch from '../models/Pitch.js';
import { protect, ownerOnly } from '../middleware/auth.js';
import { getFormatMeta, nowInAppTz } from '../utils/pricing.js';
import { ensureUpcomingSlots } from '../utils/slotRoller.js';
import { calculateHourlyPrice, loadPricingRulesByOwner } from '../utils/ownerPricing.js';

const router = Router();

export function serializeSlot(slotDoc, pricingRules = null) {
  const s = typeof slotDoc.toObject === 'function' ? slotDoc.toObject() : slotDoc;
  const pitchObj = s.pitch && typeof s.pitch === 'object' && s.pitch._id ? s.pitch : null;
  const ownerObj = s.owner && typeof s.owner === 'object' && s.owner._id ? s.owner : null;
  const resolvedPhone = s.ownerPhone || pitchObj?.ownerPhone || ownerObj?.phone || '';
  // الموعد عدّى لو تاريخه فات، أو تاريخه النهاردة وساعته بدأت خلاص
  const { dateStr: todayStr, hour: nowHour } = nowInAppTz();
  const isPast =
    String(s.dateStr) < todayStr ||
    (String(s.dateStr) === todayStr && Number(s.startHour) <= nowHour);

  // سعر الساعة النهائي: سعر الملعب (أو سعر الموعد) بعد قواعد التسعير الديناميكي
  // اللي صاحب الملعب ظابطها في لوحته — عشان اللاعب يدفع نفس اللي صاحب الملعب شايفه
  const formatMeta = getFormatMeta(s.format);
  const fallbackBase =
    Number(s.startHour) >= 17 ? formatMeta.eveningPrice : formatMeta.morningPrice;
  const baseForPricing =
    Number(s.price) > 0
      ? Number(s.price)
      : Number(pitchObj?.pricePerHour) > 0
        ? Number(pitchObj.pricePerHour)
        : fallbackBase;
  const priced = calculateHourlyPrice(baseForPricing, s.startHour, pricingRules);

  return {
    id: String(s._id),
    pitchId: pitchObj ? String(pitchObj._id) : String(s.pitch),
    ownerId: ownerObj ? String(ownerObj._id) : String(s.owner),
    ownerName: ownerObj?.name || '',
    ownerPhone: resolvedPhone,
    dateStr: s.dateStr,
    startHour: s.startHour,
    endHour: s.endHour,
    format: s.format,
    price: s.price ?? null,
    baseHourlyPrice: baseForPricing,
    hourlyPrice: priced.hourlyPrice,
    priceBadge: priced.badge,
    status: s.status,
    isPast,
    totalCapacity: s.totalCapacity,
    hasReferee: Boolean(s.hasReferee),
    isFilmed: Boolean(s.isFilmed),
    joinedPlayers: s.joinedPlayers || [],
    bookedByUserId: s.bookedByUserId ? String(s.bookedByUserId) : null,
    chatMessages: s.chatMessages || [],
    pitch: pitchObj
      ? {
          id: String(pitchObj._id),
          name: pitchObj.name,
          governorate: pitchObj.governorate || 'القاهرة',
          district: pitchObj.district || '',
          address: pitchObj.address || '',
          mapUrl: pitchObj.mapUrl || '',
          surface: pitchObj.surface || 'نجيل صناعي',
          floodlights: pitchObj.floodlights || 'كشافات LED',
          rating: pitchObj.rating ?? 4.8,
          amenities: pitchObj.amenities || [],
          formats: pitchObj.formats || [pitchObj.pitchSize || '5v5'],
          pricePerHour: pitchObj.pricePerHour || 300,
          ownerPhone: pitchObj.ownerPhone || resolvedPhone,
        }
      : null,
  };
}

router.get('/', async (req, res) => {
  // كل ما حد يفتح «احجز ميعاد» بنتأكد إن الأسبوع الجاي متولّد
  await ensureUpcomingSlots().catch(() => {});

  const { dateStr: todayStr } = nowInAppTz();
  const q = {};
  if (req.query.dateStr) {
    // تاريخ عدّى خلاص مفيش مواعيد بتتعرض فيه
    if (String(req.query.dateStr) < todayStr) return res.json([]);
    q.dateStr = String(req.query.dateStr);
  } else {
    q.dateStr = { $gte: todayStr };
  }
  if (req.query.pitchId) q.pitch = req.query.pitchId;
  if (req.query.format && req.query.format !== 'all') q.format = req.query.format;
  if (req.query.status && req.query.status !== 'all') q.status = req.query.status;

  if (req.query.governorate && req.query.governorate !== 'all' && req.query.governorate !== 'الكل') {
    const pitchIds = await Pitch.find({ governorate: req.query.governorate }).distinct('_id');
    q.pitch = req.query.pitchId ? q.pitch : { $in: pitchIds };
  }

  const slots = await Slot.find(q)
    .populate('pitch')
    .populate('owner', 'name phone')
    .sort({ dateStr: 1, startHour: 1 });

  const ownerIdOf = (s) => String(s.owner?._id || s.owner || '');
  const rulesByOwner = await loadPricingRulesByOwner(slots.map(ownerIdOf));
  res.json(
    slots
      .filter((s) => Boolean(s.pitch))
      .map((s) => serializeSlot(s, rulesByOwner.get(ownerIdOf(s))))
  );
});

router.get('/owner', protect, ownerOnly, async (req, res) => {
  const q = { owner: req.user._id };
  if (req.query.dateStr) q.dateStr = String(req.query.dateStr);
  if (req.query.pitchId && req.query.pitchId !== 'all') q.pitch = req.query.pitchId;

  const slots = await Slot.find(q)
    .populate('pitch')
    .populate('owner', 'name phone')
    .sort({ dateStr: 1, startHour: 1 });

  const ownerIdOf = (s) => String(s.owner?._id || s.owner || '');
  const rulesByOwner = await loadPricingRulesByOwner(slots.map(ownerIdOf));
  res.json(
    slots
      .filter((s) => Boolean(s.pitch))
      .map((s) => serializeSlot(s, rulesByOwner.get(ownerIdOf(s))))
  );
});

router.post('/', protect, ownerOnly, async (req, res) => {
  const { pitchId, dateStr, format, price, ownerPhone } = req.body;
  const hoursInput = Array.isArray(req.body.hours)
    ? req.body.hours.map(Number)
    : req.body.startHour !== undefined
      ? [Number(req.body.startHour)]
      : [];

  if (!pitchId || !dateStr || hoursInput.length === 0) {
    return res.status(400).json({ message: 'الملعب والتاريخ والساعات المتاحة مطلوبة' });
  }

  const { dateStr: todayStr, hour: nowHour } = nowInAppTz();
  if (String(dateStr) < todayStr) {
    return res.status(400).json({ message: 'لا يمكن إضافة مواعيد في تاريخ ماضٍ' });
  }

  const pitch = await Pitch.findById(pitchId);
  if (!pitch) return res.status(404).json({ message: 'الملعب غير موجود' });
  if (String(pitch.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بإضافة مواعيد لملعب لا تملكه' });
  }

  const resolvedPhone = String(ownerPhone || pitch.ownerPhone || req.user.phone || '').trim();
  if (!resolvedPhone) {
    return res.status(400).json({ message: 'رقم الهاتف الخاص باستلام تحويلات الحجز مطلوب' });
  }

  const chosenFormat = format || pitch.pitchSize || '5v5';
  const meta = getFormatMeta(chosenFormat);
  const customPrice =
    price !== undefined && price !== null && price !== '' && Number(price) > 0
      ? Number(price)
      : pitch.pricePerHour || null;

  const created = [];
  const skipped = [];
  const passed = [];

  for (const h of hoursInput) {
    if (!Number.isInteger(h) || h < 0 || h > 23) {
      return res.status(400).json({ message: 'ساعة غير صالحة' });
    }
    if (String(dateStr) === todayStr && h <= nowHour) {
      passed.push(h);
      continue;
    }
    const exists = await Slot.exists({ pitch: pitch._id, dateStr, startHour: h });
    if (exists) {
      skipped.push(h);
      continue;
    }

    const slot = await Slot.create({
      pitch: pitch._id,
      owner: req.user._id,
      ownerPhone: resolvedPhone,
      dateStr,
      startHour: h,
      endHour: h + 1,
      format: meta.id,
      price: customPrice,
      status: 'available',
      totalCapacity: meta.totalPlayers,
      chatMessages: [
        {
          id: `m-${pitch._id}-${dateStr}-${h}-init`,
          senderName: 'إدارة الملعب',
          senderHandle: '@mal3ab_admin',
          text: 'مرحباً! يمكنك التنسيق مع باقي اللاعبين هنا فور تأكيد الحجز.',
          time: 'الآن',
        },
      ],
    });
    const populated = await Slot.findById(slot._id)
      .populate('pitch')
      .populate('owner', 'name phone');
    created.push(serializeSlot(populated));
  }

  if (created.length === 0 && passed.length > 0 && skipped.length === 0) {
    return res.status(400).json({
      message: 'الساعات دي عدّت النهاردة، اختار ساعة جاية',
      passed,
    });
  }

  if (created.length === 0 && skipped.length > 0 && hoursInput.length === 1) {
    return res.status(409).json({ message: 'هذا الموعد مضاف بالفعل لهذا الملعب' });
  }

  res.status(201).json({ created, skipped, passed });
});

router.patch('/:id', protect, ownerOnly, async (req, res) => {
  const slot = await Slot.findById(req.params.id);
  if (!slot) return res.status(404).json({ message: 'الموعد غير موجود' });
  if (String(slot.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بتعديل موعد لا تملكه' });
  }
  if (slot.status === 'booked') {
    return res.status(409).json({ message: 'لا يمكن تعديل موعد محجوز بالفعل' });
  }

  if (req.body.ownerPhone !== undefined) {
    const phone = String(req.body.ownerPhone).trim();
    if (!phone) return res.status(400).json({ message: 'رقم الهاتف مطلوب' });
    slot.ownerPhone = phone;
  }
  if (req.body.price !== undefined) {
    const p = Number(req.body.price);
    slot.price = Number.isFinite(p) && p > 0 ? p : null;
  }
  if (req.body.format !== undefined) {
    const meta = getFormatMeta(req.body.format);
    slot.format = meta.id;
    slot.totalCapacity = meta.totalPlayers;
  }

  await slot.save();
  const populated = await Slot.findById(slot._id)
    .populate('pitch')
    .populate('owner', 'name phone');
  res.json(serializeSlot(populated));
});

router.delete('/:id', protect, ownerOnly, async (req, res) => {
  const slot = await Slot.findById(req.params.id);
  if (!slot) return res.status(404).json({ message: 'الموعد غير موجود' });
  if (String(slot.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بحذف موعد لا تملكه' });
  }
  if (slot.status === 'booked') {
    return res.status(409).json({ message: 'لا يمكن حذف موعد محجوز، قم بإلغاء الحجز أولاً' });
  }
  await slot.deleteOne();
  res.json({ success: true });
});

router.post('/:id/chat', protect, async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'نص الرسالة مطلوب' });

  const slot = await Slot.findById(req.params.id);
  if (!slot) return res.status(404).json({ message: 'الموعد غير موجود' });

  const newMsg = {
    id: `msg-${Date.now()}`,
    senderName: req.user.name,
    senderHandle: req.user.phone || req.user.email,
    text,
    time: 'الآن',
  };
  slot.chatMessages.push(newMsg);
  await slot.save();

  res.status(201).json(newMsg);
});

export default router;
