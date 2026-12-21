import { Router } from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import User from '../models/User.js';
import { protect, ownerOnly } from '../middleware/auth.js';
import {
  calculateServerBookingPrice,
  formatHourLabel,
  getFormatMeta,
  nowInAppTz,
} from '../utils/pricing.js';
import { serializeSlot } from './slots.js';
import { calculateHourlyPrice, loadPricingRulesByOwner } from '../utils/ownerPricing.js';

const router = Router();

function serializeBooking(doc) {
  const b = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const pitchObj = b.pitch && typeof b.pitch === 'object' && b.pitch._id ? b.pitch : null;
  const ownerObj = b.owner && typeof b.owner === 'object' && b.owner._id ? b.owner : null;
  const playerObj = b.player && typeof b.player === 'object' && b.player._id ? b.player : null;
  const slotObj = b.slot && typeof b.slot === 'object' && b.slot._id ? b.slot : null;

  return {
    id: String(b._id),
    bookingCode: b.bookingCode || `BK-${String(b._id).slice(-6).toUpperCase()}`,
    fieldId: b.fieldId || (pitchObj ? String(pitchObj._id) : ''),
    pitchId: pitchObj ? String(pitchObj._id) : b.pitch ? String(b.pitch) : b.fieldId,
    fieldName: b.fieldName || pitchObj?.name || '',
    fieldWhere:
      b.fieldWhere ||
      (pitchObj ? `${pitchObj.governorate || ''} — ${pitchObj.address || pitchObj.district || ''}` : ''),
    date: b.date,
    time: b.time,
    startHour: b.startHour ?? slotObj?.startHour ?? null,
    endHour: b.endHour ?? slotObj?.endHour ?? null,
    format: b.format || slotObj?.format || pitchObj?.pitchSize || '5v5',
    hasReferee: Boolean(b.hasReferee),
    isFilmed: Boolean(b.isFilmed),
    bookingType: b.bookingType || 'full',
    price: Number(b.price) || 0,
    depositPaid: Number(b.depositPaid) || 0,
    status: b.status || 'confirmed',
    paymentMethod: b.paymentMethod || 'transfer',
    proofImage: b.proofImage || '',
    proofName: b.proofName || '',
    source: b.source || 'احجز ميعاد',
    notes: b.notes || '',
    slotId: b.slotId || (slotObj ? String(slotObj._id) : b.slot ? String(b.slot) : ''),
    playerId: playerObj ? String(playerObj._id) : b.player ? String(b.player) : null,
    playerName: b.playerName || playerObj?.name || '',
    playerEmail: b.playerEmail || playerObj?.email || '',
    playerPhone: b.playerPhone || playerObj?.phone || '',
    ownerId: ownerObj ? String(ownerObj._id) : b.owner ? String(b.owner) : null,
    ownerName: b.ownerName || ownerObj?.name || '',
    ownerPhone: b.ownerPhone || slotObj?.ownerPhone || pitchObj?.ownerPhone || ownerObj?.phone || '',
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
  };
}

async function releaseSlotForCancelledBooking(booking) {
  if (!booking.slot) return;
  const slot = await Slot.findById(booking.slot);
  if (!slot) return;

  if (booking.bookingType === 'join_spot') {
    slot.joinedPlayers = (slot.joinedPlayers || []).filter(
      (p) => String(p.userId || p.id) !== String(booking.player)
    );
    if (slot.status === 'booked' && slot.joinedPlayers.length < slot.totalCapacity) {
      slot.status = slot.joinedPlayers.length > 0 ? 'needs_players' : 'available';
      slot.bookedByUserId = null;
    }
    await slot.save();
    return;
  }

  slot.status = 'available';
  slot.bookedByUserId = null;
  slot.joinedPlayers = (slot.joinedPlayers || []).filter(
    (p) => String(p.userId || p.id) !== String(booking.player)
  );
  await slot.save();
}

router.use(protect);

router.get('/owner', ownerOnly, async (req, res) => {
  const ownerPitchIds = await Pitch.find({ owner: req.user._id }).distinct('_id');
  const rows = await Booking.find({
    $or: [{ owner: req.user._id }, { pitch: { $in: ownerPitchIds } }],
  })
    .populate('pitch', 'name governorate district address ownerPhone pitchSize')
    .populate('player', 'name email phone')
    .populate('owner', 'name phone')
    .populate('slot', 'startHour endHour format ownerPhone')
    .sort({ createdAt: -1 });

  res.json(rows.map(serializeBooking));
});

router.get('/mine', async (req, res) => {
  const rows = await Booking.find({
    $or: [{ player: req.user._id }, { playerEmail: req.user.email }],
  })
    .populate('pitch', 'name governorate district address ownerPhone pitchSize')
    .populate('owner', 'name phone')
    .populate('slot', 'startHour endHour format ownerPhone')
    .sort({ createdAt: -1 });

  res.json(rows.map(serializeBooking));
});

router.get('/availability', async (req, res) => {
  const { fieldId, date } = req.query;
  if (!fieldId || !date) {
    return res.status(400).json({ message: 'fieldId و date مطلوبان' });
  }
  const active = await Booking.find({
    fieldId: String(fieldId),
    date: String(date),
    status: { $ne: 'cancelled' },
  }).select('time startHour bookingType status');
  res.json(active);
});

router.post('/', async (req, res) => {
  const {
    slotId,
    hasReferee = false,
    isFilmed = false,
    bookingType = 'full',
    paymentMethod = 'transfer',
    proofImage = '',
    proofName = '',
    notes = '',
  } = req.body;

  if (!slotId || !mongoose.Types.ObjectId.isValid(slotId)) {
    return res.status(400).json({ message: 'يرجى اختيار موعد صالح للحجز من جدول المواعيد' });
  }

  if (!['full', 'join_spot'].includes(bookingType)) {
    return res.status(400).json({ message: 'نوع الحجز غير صحيح' });
  }

  if (!['cash', 'transfer'].includes(paymentMethod)) {
    return res.status(400).json({ message: 'طريقة الدفع غير صحيحة' });
  }

  // شرط صاحب المنصة: الحجز بالتحويل لازم معاه صورة إيصال التحويل
  if (paymentMethod === 'transfer' && !String(proofImage || '').trim()) {
    return res.status(400).json({
      message: 'ارفع صورة إيصال التحويل قبل تأكيد الحجز، أو اختار «كاش في الملعب»',
    });
  }

  const slot = await Slot.findById(slotId).populate('pitch');
  if (!slot || !slot.pitch) {
    return res.status(404).json({ message: 'الموعد المطلوب غير موجود' });
  }

  const { dateStr: todayStr, hour: nowHour } = nowInAppTz();
  if (slot.dateStr < todayStr) {
    return res.status(400).json({ message: 'تاريخ في الماضي ممنوع الحجز فيه' });
  }
  if (String(slot.dateStr) === todayStr && Number(slot.startHour) <= nowHour) {
    return res.status(400).json({
      message: 'الموعد ده عدّى خلاص، اختار موعد جاي من المواعيد المتاحة',
    });
  }

  const pitch = slot.pitch;
  const ownerUser = await User.findById(pitch.owner || slot.owner).select('name phone');
  const resolvedOwnerPhone = slot.ownerPhone || pitch.ownerPhone || ownerUser?.phone || '';
  const timeLabel = `${formatHourLabel(slot.startHour)} - ${formatHourLabel(slot.endHour)}`;

  // Prevent duplicate booking by the same user on the same slot
  const duplicateMine = await Booking.exists({
    slot: slot._id,
    $or: [{ player: req.user._id }, { playerEmail: req.user.email }],
    status: { $ne: 'cancelled' },
  });
  if (duplicateMine) {
    return res.status(409).json({ message: 'تم تأكيد هذا الحجز بالفعل لحسابك' });
  }

  let updatedSlot = null;
  let effectiveReferee = Boolean(hasReferee);
  let effectiveFilmed = Boolean(isFilmed);

  const playerEntry = {
    id: String(req.user._id),
    userId: req.user._id,
    name: req.user.name,
    handle: req.user.phone || req.user.email,
    position: 'لاعب',
    rating: 4.8,
    matchesPlayed: 12,
    avatarBg: '#22c55e',
  };

  if (bookingType === 'join_spot' && slot.status === 'needs_players') {
    effectiveReferee = Boolean(slot.hasReferee);
    effectiveFilmed = Boolean(slot.isFilmed);

    const alreadyJoined = (slot.joinedPlayers || []).some(
      (p) => String(p.userId || p.id) === String(req.user._id)
    );
    if (alreadyJoined) {
      return res.status(409).json({ message: 'أنت منضم بالفعل لهذا الموعد' });
    }

    const willComplete = slot.joinedPlayers.length + 1 >= slot.totalCapacity;
    updatedSlot = await Slot.findOneAndUpdate(
      {
        _id: slot._id,
        status: 'needs_players',
        $expr: { $lt: [{ $size: '$joinedPlayers' }, '$totalCapacity'] },
      },
      {
        $push: { joinedPlayers: playerEntry },
        ...(willComplete
          ? { $set: { status: 'booked', bookedByUserId: req.user._id } }
          : {}),
      },
      { new: true }
    )
      .populate('pitch')
      .populate('owner', 'name phone');

    if (!updatedSlot) {
      return res.status(409).json({ message: 'اكتمل العدد أو تم حجز الموعد بالفعل' });
    }
  } else {
    // Full slot booking — atomic lock at DB level
    const existingActiveFull = await Booking.exists({
      fieldId: String(pitch._id),
      date: slot.dateStr,
      time: timeLabel,
      bookingType: 'full',
      status: { $in: ['confirmed', 'pending', 'pending_deposit'] },
    });
    if (existingActiveFull) {
      return res.status(409).json({ message: 'الموعد اتحجز بالفعل من لاعب آخر' });
    }

    updatedSlot = await Slot.findOneAndUpdate(
      { _id: slot._id, status: { $ne: 'booked' } },
      {
        $set: {
          status: 'booked',
          hasReferee: effectiveReferee,
          isFilmed: effectiveFilmed,
          bookedByUserId: req.user._id,
        },
        $push: { joinedPlayers: playerEntry },
      },
      { new: true }
    )
      .populate('pitch')
      .populate('owner', 'name phone');

    if (!updatedSlot) {
      return res.status(409).json({ message: 'الموعد اتحجز بالفعل' });
    }
  }

  // السعر الأساسي = سعر الملعب/الموعد، وبعده قواعد التسعير الديناميكي بتاعة صاحب الملعب
  const pitchOwnerId = pitch.owner || slot.owner;
  const rulesByOwner = await loadPricingRulesByOwner([pitchOwnerId]);
  const baseForPricing =
    Number(slot.price) > 0
      ? Number(slot.price)
      : Number(pitch.pricePerHour) > 0
        ? Number(pitch.pricePerHour)
        : null;
  const hourly = calculateHourlyPrice(
    baseForPricing ??
      (Number(slot.startHour) >= 17
        ? getFormatMeta(slot.format).eveningPrice
        : getFormatMeta(slot.format).morningPrice),
    slot.startHour,
    rulesByOwner.get(String(pitchOwnerId))
  );

  const pricing = calculateServerBookingPrice({
    format: slot.format,
    startHour: slot.startHour,
    hasReferee: effectiveReferee,
    isFilmed: effectiveFilmed,
    customBasePrice: hourly.hourlyPrice,
  });

  const finalPrice =
    bookingType === 'join_spot' && slot.status === 'needs_players'
      ? pricing.perPlayerPrice
      : pricing.totalPrice;

  const initialStatus = paymentMethod === 'transfer' ? 'pending_deposit' : 'confirmed';
  const bookingCode = `BK-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;

  try {
    const created = await Booking.create({
      bookingCode,
      fieldId: String(pitch._id),
      fieldName: pitch.name,
      fieldWhere: `${pitch.governorate || ''} — ${pitch.address || pitch.district || ''}`,
      date: slot.dateStr,
      time: timeLabel,
      startHour: slot.startHour,
      endHour: slot.endHour,
      format: slot.format,
      hasReferee: effectiveReferee,
      isFilmed: effectiveFilmed,
      bookingType: bookingType === 'join_spot' && slot.status === 'needs_players' ? 'join_spot' : 'full',
      price: finalPrice,
      depositPaid: 0,
      player: req.user._id,
      playerName: req.user.name,
      playerEmail: req.user.email,
      playerPhone: req.user.phone || '',
      owner: pitch.owner || slot.owner,
      ownerName: ownerUser?.name || '',
      ownerPhone: resolvedOwnerPhone,
      pitch: pitch._id,
      slot: slot._id,
      slotId: String(slot._id),
      paymentMethod,
      proofImage: paymentMethod === 'transfer' ? String(proofImage || '') : '',
      proofName: paymentMethod === 'transfer' ? String(proofName || '') : '',
      source: 'احجز ميعاد',
      notes: String(notes || '').trim(),
      status: initialStatus,
    });

    const populated = await Booking.findById(created._id)
      .populate('pitch', 'name governorate district address ownerPhone pitchSize')
      .populate('player', 'name email phone')
      .populate('owner', 'name phone')
      .populate('slot', 'startHour endHour format ownerPhone');

    return res.status(201).json({
      booking: serializeBooking(populated),
      slot: serializeSlot(updatedSlot, rulesByOwner.get(String(pitchOwnerId))),
    });
  } catch (err) {
    // Rollback slot lock if booking insert failed (e.g., duplicate key E11000)
    await Slot.findByIdAndUpdate(slot._id, {
      $set: {
        status: slot.status,
        hasReferee: slot.hasReferee,
        isFilmed: slot.isFilmed,
        bookedByUserId: slot.bookedByUserId,
        joinedPlayers: slot.joinedPlayers,
      },
    });
    if (err.code === 11000) {
      return res.status(409).json({ message: 'الموعد تم حجزه بالفعل' });
    }
    throw err;
  }
});

// Owner manual booking (e.g. phone/walk-in) persisted to MongoDB and locking slot
router.post('/owner-manual', ownerOnly, async (req, res) => {
  const {
    pitchId,
    date,
    hour,
    customerName,
    customerPhone,
    paymentMethod = 'cash',
    depositPaid = 0,
    totalPrice,
    notes = '',
    source = 'إدخال صاحب الملعب',
  } = req.body;

  if (!pitchId || !date || hour === undefined || !customerName || !customerPhone) {
    return res.status(400).json({ message: 'بيانات الملعب والتاريخ والساعة واسم ورقم العميل مطلوبة' });
  }

  const pitch = await Pitch.findById(pitchId);
  if (!pitch) return res.status(404).json({ message: 'الملعب غير موجود' });
  if (String(pitch.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'غير مسموح بالحجز على ملعب لا تملكه' });
  }

  const startHour = Number(hour);
  const endHour = startHour + 1;
  const timeLabel = `${formatHourLabel(startHour)} - ${formatHourLabel(endHour)}`;

  const { dateStr: todayStr, hour: nowHour } = nowInAppTz();
  if (String(date) < todayStr) {
    return res.status(400).json({ message: 'تاريخ في الماضي ممنوع الحجز فيه' });
  }
  if (String(date) === todayStr && startHour <= nowHour) {
    return res.status(400).json({ message: 'الموعد ده عدّى خلاص، اختار موعد جاي' });
  }

  const existingBooking = await Booking.exists({
    fieldId: String(pitch._id),
    date: String(date),
    time: timeLabel,
    status: { $in: ['confirmed', 'pending', 'pending_deposit'] },
  });
  if (existingBooking) {
    return res.status(409).json({ message: 'هذا الموعد محجوز بالفعل' });
  }

  let slot = await Slot.findOne({ pitch: pitch._id, dateStr: String(date), startHour });
  if (slot && slot.status === 'booked') {
    return res.status(409).json({ message: 'هذا الموعد محجوز بالفعل' });
  }

  const meta = getFormatMeta(pitch.pitchSize || '5v5');
  const resolvedPhone = slot?.ownerPhone || pitch.ownerPhone || req.user.phone || '';
  const priceNum = Number(totalPrice) > 0 ? Number(totalPrice) : pitch.pricePerHour || 300;
  const paidNum = Math.min(Math.max(0, Number(depositPaid) || 0), priceNum);
  const status = paidNum === 0 ? 'pending_deposit' : 'confirmed';

  if (!slot) {
    slot = await Slot.create({
      pitch: pitch._id,
      owner: req.user._id,
      ownerPhone: resolvedPhone || '01000000000',
      dateStr: String(date),
      startHour,
      endHour,
      format: meta.id,
      price: priceNum,
      status: 'booked',
      totalCapacity: meta.totalPlayers,
    });
  } else {
    slot.status = 'booked';
    await slot.save();
  }

  const mappedPayment = /كاش|cash/i.test(String(paymentMethod)) ? 'cash' : 'transfer';
  const bookingCode = `BK-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;

  const created = await Booking.create({
    bookingCode,
    fieldId: String(pitch._id),
    fieldName: pitch.name,
    fieldWhere: `${pitch.governorate || ''} — ${pitch.address || pitch.district || ''}`,
    date: String(date),
    time: timeLabel,
    startHour,
    endHour,
    format: slot.format,
    bookingType: 'full',
    price: priceNum,
    depositPaid: paidNum,
    playerName: String(customerName).trim(),
    playerEmail: `manual-${Date.now()}@malabak.local`,
    playerPhone: String(customerPhone).trim(),
    owner: req.user._id,
    ownerName: req.user.name,
    ownerPhone: resolvedPhone,
    pitch: pitch._id,
    slot: slot._id,
    slotId: String(slot._id),
    paymentMethod: mappedPayment,
    source,
    notes: String(notes || '').trim(),
    status,
  });

  const populated = await Booking.findById(created._id)
    .populate('pitch', 'name governorate district address ownerPhone pitchSize')
    .populate('owner', 'name phone')
    .populate('slot', 'startHour endHour format ownerPhone');

  res.status(201).json(serializeBooking(populated));
});

router.patch('/:id/status', async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'الحجز غير موجود' });

  const isOwner = booking.owner && String(booking.owner) === String(req.user._id);
  const isPlayer =
    (booking.player && String(booking.player) === String(req.user._id)) ||
    booking.playerEmail === req.user.email;

  if (!isOwner && !isPlayer) {
    return res.status(403).json({ message: 'غير مسموح لك بتعديل هذا الحجز' });
  }

  const { status, depositPaid } = req.body;
  const allowed = ['pending_deposit', 'confirmed', 'cancelled', 'completed'];

  if (status !== undefined) {
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'حالة الحجز غير صالحة' });
    }
    if (!isOwner && status !== 'cancelled') {
      return res.status(403).json({ message: 'يمكن لصاحب الملعب فقط تأكيد الحجز' });
    }
    booking.status = status;
    if (status === 'cancelled') {
      await releaseSlotForCancelledBooking(booking);
    }
  }

  if (depositPaid !== undefined) {
    if (!isOwner) {
      return res.status(403).json({ message: 'تحديث المدفوعات متاح لصاحب الملعب فقط' });
    }
    booking.depositPaid = Math.max(0, Number(depositPaid) || 0);
  }

  await booking.save();
  const populated = await Booking.findById(booking._id)
    .populate('pitch', 'name governorate district address ownerPhone pitchSize')
    .populate('player', 'name email phone')
    .populate('owner', 'name phone')
    .populate('slot', 'startHour endHour format ownerPhone');

  res.json(serializeBooking(populated));
});

router.delete('/:id', async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'الحجز غير موجود' });

  const isOwner = booking.owner && String(booking.owner) === String(req.user._id);
  const isPlayer =
    (booking.player && String(booking.player) === String(req.user._id)) ||
    booking.playerEmail === req.user.email;

  if (!isOwner && !isPlayer) {
    return res.status(403).json({ message: 'غير مسموح لك بإلغاء هذا الحجز' });
  }

  booking.status = 'cancelled';
  await booking.save();
  await releaseSlotForCancelledBooking(booking);

  const populated = await Booking.findById(booking._id)
    .populate('pitch', 'name governorate district address ownerPhone pitchSize')
    .populate('player', 'name email phone')
    .populate('owner', 'name phone')
    .populate('slot', 'startHour endHour format ownerPhone');

  res.json(serializeBooking(populated));
});

export default router;
