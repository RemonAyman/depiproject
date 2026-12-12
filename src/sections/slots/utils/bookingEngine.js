import {
  EVENING_START_HOUR,
  FILMING_FEE,
  FORMATS,
  PITCHES,
  REFEREE_FEE,
} from '../data/pitchesData';

const ARABIC_DAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export function toLocalDateStr(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayStr(now = new Date()) {
  return toLocalDateStr(now);
}

export function getYesterdayObj(now = new Date()) {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return {
    dateStr: toLocalDateStr(d),
    dayName: ARABIC_DAYS[d.getDay()],
    formattedDate: `${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]}`,
    isPast: true,
    isToday: false,
  };
}

export function getNext7Days(now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    return {
      dateStr: toLocalDateStr(d),
      dayName: ARABIC_DAYS[d.getDay()],
      formattedDate: `${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]}`,
      isPast: false,
      isToday: i === 0,
    };
  });
}

export function isPastDate(dateStr, todayStr = getTodayStr()) {
  if (!dateStr) return false;
  return dateStr < todayStr;
}

/**
 * الموعد بيبقى «عدّى» لو تاريخه فات، أو لو تاريخه النهاردة وساعته بدأت خلاص.
 * ده اللي بيمنع إن مواعيد النهاردة الصبح تفضل معروضة كإنها متاحة بعد الضهر.
 */
export function isPastSlot(dateStr, startHour, now = new Date()) {
  if (!dateStr) return false;
  const todayStr = toLocalDateStr(now);
  if (dateStr < todayStr) return true;
  if (dateStr > todayStr) return false;
  return Number(startHour) <= now.getHours();
}

export function isEveningSlot(startHour) {
  return startHour >= EVENING_START_HOUR;
}

export function calculateBookingPrice({
  format = '5v5',
  startHour = 18,
  hasReferee = false,
  isFilmed = false,
  customBasePrice = null,
}) {
  const formatObj = FORMATS.find((f) => f.id === format) || FORMATS[0];
  const evening = isEveningSlot(startHour);
  const defaultBase = evening ? formatObj.eveningPrice : formatObj.morningPrice;
  const basePrice =
    Number.isFinite(Number(customBasePrice)) && Number(customBasePrice) > 0
      ? Number(customBasePrice)
      : defaultBase;
  const refereeFee = hasReferee ? REFEREE_FEE : 0;
  const filmingFee = isFilmed ? FILMING_FEE : 0;
  const totalPrice = basePrice + refereeFee + filmingFee;
  const perPlayerPrice = Math.ceil(totalPrice / formatObj.totalPlayers);

  return {
    formatLabel: formatObj.label,
    totalPlayers: formatObj.totalPlayers,
    period: evening ? 'evening' : 'morning',
    periodLabel: evening ? 'مسائي' : 'صباحي',
    basePrice,
    refereeFee,
    filmingFee,
    totalPrice,
    perPlayerPrice,
  };
}

/**
 * Atomic booking check & mutation helper.
 * Ensures:
 * 1. Past dates are rejected.
 * 2. Unauthenticated users cannot complete booking (signals auth redirect).
 * 3. Concurrent bookings on an already-booked slot return "الموعد اتحجز".
 * 4. Duplicate booking by the same user on the same slot is prevented.
 */
export function processBookingAttempt({
  slots,
  existingBookings,
  slotId,
  user,
  hasReferee,
  isFilmed,
  bookingType = 'full', // 'full' | 'join_spot'
  todayStr = getTodayStr(),
}) {
  if (!user) {
    return { ok: false, code: 'AUTH_REQUIRED', error: 'يجب تسجيل الدخول أولاً' };
  }

  const targetSlot = slots.find((s) => s.id === slotId);
  if (!targetSlot) {
    return { ok: false, code: 'NOT_FOUND', error: 'الموعد غير موجود' };
  }

  if (isPastDate(targetSlot.dateStr, todayStr)) {
    return { ok: false, code: 'PAST_DATE', error: 'تاريخ في الماضي ممنوع الحجز فيه' };
  }

  // Test case 3: If another user already booked this slot
  if (targetSlot.status === 'booked') {
    return { ok: false, code: 'ALREADY_BOOKED', error: 'الموعد اتحجز' };
  }

  // Idempotency / double-submit check for same user and slot
  const alreadyInMyBookings = existingBookings.some(
    (b) => b.slotId === slotId && b.userId === user.id
  );
  if (alreadyInMyBookings) {
    return { ok: false, code: 'DUPLICATE_BOOKING', error: 'تم تأكيد هذا الحجز بالفعل' };
  }

  // الانضمام لتقسيمة مفتوحة مايغيّرش اختيارات صاحب الحجز (الحكم والتصوير)
  const joiningOpenMatch =
    bookingType === 'join_spot' && targetSlot.status === 'needs_players';
  const effectiveHasReferee = joiningOpenMatch ? Boolean(targetSlot.hasReferee) : Boolean(hasReferee);
  const effectiveIsFilmed = joiningOpenMatch ? Boolean(targetSlot.isFilmed) : Boolean(isFilmed);

  const pricing = calculateBookingPrice({
    format: targetSlot.format,
    startHour: targetSlot.startHour,
    hasReferee: effectiveHasReferee,
    isFilmed: effectiveIsFilmed,
  });

  const userAsPlayer = {
    id: user.id,
    name: user.name,
    handle: user.handle,
    position: user.position || 'لاعب',
    rating: 4.8,
    matchesPlayed: 12,
    avatarBg: '#22c55e',
  };

  let nextStatus = 'booked';
  let nextPlayers = [...targetSlot.joinedPlayers, userAsPlayer];

  if (bookingType === 'join_spot' && targetSlot.status === 'needs_players') {
    const remainingAfterJoin = targetSlot.totalCapacity - nextPlayers.length;
    nextStatus = remainingAfterJoin <= 0 ? 'booked' : 'needs_players';
  } else {
    // Full booking locks the slot immediately in the schedule
    nextStatus = 'booked';
  }

  const updatedSlot = {
    ...targetSlot,
    status: nextStatus,
    hasReferee: effectiveHasReferee,
    isFilmed: effectiveIsFilmed,
    joinedPlayers: nextPlayers,
    bookedByUserId: nextStatus === 'booked' ? user.id : targetSlot.bookedByUserId,
  };

  const bookingRecord = {
    id: `BK-${Date.now().toString(36).toUpperCase()}`,
    slotId: targetSlot.id,
    pitchId: targetSlot.pitchId,
    // اسم الملعب محفوظ مع الحجز عشان لوحة صاحب الملعب تعرضه من غير ما تعتمد على داتا القسم
    pitchName: PITCHES.find((p) => p.id === targetSlot.pitchId)?.name || '',
    dateStr: targetSlot.dateStr,
    startHour: targetSlot.startHour,
    endHour: targetSlot.endHour,
    format: targetSlot.format,
    hasReferee: effectiveHasReferee,
    isFilmed: effectiveIsFilmed,
    bookingType,
    totalPrice:
      bookingType === 'join_spot' && targetSlot.status === 'needs_players'
        ? pricing.perPlayerPrice
        : pricing.totalPrice,
    fullMatchPrice: pricing.totalPrice,
    periodLabel: pricing.periodLabel,
    userId: user.id,
    userName: user.name,
    createdAt: new Date().toISOString(),
  };

  const updatedSlots = slots.map((s) => (s.id === slotId ? updatedSlot : s));

  return {
    ok: true,
    updatedSlots,
    updatedSlot,
    bookingRecord,
  };
}
