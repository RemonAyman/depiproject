import { describe, it, expect } from 'vitest';
import {
  calculateBookingPrice,
  getNext7Days,
  getTodayStr,
  getYesterdayObj,
  isPastDate,
  isPastSlot,
  processBookingAttempt,
} from './bookingEngine';
import { generateInitialSlots } from '../data/pitchesData';

const USER = { id: 'user-1', name: 'أحمد', handle: '01000000001', position: 'مهاجم' };
const OTHER = { id: 'user-2', name: 'كريم', handle: '01000000002', position: 'مدافع' };

const freshSlots = () => generateInitialSlots(getNext7Days());

describe('حساب السعر', () => {
  it('الصباحي أرخص من المسائي ونفس السعر الأساسي', () => {
    const morning = calculateBookingPrice({ format: '5v5', startHour: 10 });
    const evening = calculateBookingPrice({ format: '5v5', startHour: 20 });

    expect(morning.periodLabel).toBe('صباحي');
    expect(evening.periodLabel).toBe('مسائي');
    expect(morning.totalPrice).toBe(250);
    expect(evening.totalPrice).toBe(350);
    expect(evening.totalPrice).toBeGreaterThan(morning.totalPrice);
  });

  it('الحكم والتصوير بيتضافوا على سعر الملعب', () => {
    const full = calculateBookingPrice({
      format: '11v11',
      startHour: 20,
      hasReferee: true,
      isFilmed: true,
    });
    expect(full.totalPrice).toBe(1150 + 150 + 200);
    expect(full.perPlayerPrice).toBe(Math.ceil(full.totalPrice / full.totalPlayers));
  });

  it('بيحترم السعر المخصص للموعد من صاحب الملعب', () => {
    const custom = calculateBookingPrice({
      format: '5v5',
      startHour: 20,
      customBasePrice: 420,
      hasReferee: true,
    });
    expect(custom.basePrice).toBe(420);
    expect(custom.totalPrice).toBe(420 + 150);
  });
});

describe('منع التواريخ اللي فاتت', () => {
  it('أمس يعتبر تاريخ فات والنهارده لأ', () => {
    const today = getTodayStr();
    expect(isPastDate(getYesterdayObj().dateStr, today)).toBe(true);
    expect(isPastDate(today, today)).toBe(false);
  });

  it('الحجز في يوم فات مرفوض', () => {
    const slots = freshSlots();
    const slot = slots.find((s) => s.status === 'available');
    const result = processBookingAttempt({
      slots,
      existingBookings: [],
      slotId: slot.id,
      user: USER,
      todayStr: getTodayStr(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
    });
    expect(result.ok).toBe(false);
    expect(result.code).toBe('PAST_DATE');
  });
});

describe('المواعيد اللي عدّت', () => {
  const now = new Date('2026-12-12T20:30:00');

  it('ساعة بدأت خلاص النهاردة بتبقى موعد فات', () => {
    expect(isPastSlot('2026-12-12', 9, now)).toBe(true);
    expect(isPastSlot('2026-12-12', 19, now)).toBe(true);
    expect(isPastSlot('2026-12-12', 20, now)).toBe(true);
  });

  it('ساعة لسه جاية النهاردة مش فاتت', () => {
    expect(isPastSlot('2026-12-12', 21, now)).toBe(false);
    expect(isPastSlot('2026-12-12', 23, now)).toBe(false);
  });

  it('بكرة مش فات وأول إمبارح فات', () => {
    expect(isPastSlot('2026-12-13', 7, now)).toBe(false);
    expect(isPastSlot('2026-12-11', 23, now)).toBe(true);
  });
});

describe('قفل الموعد بعد الحجز', () => {
  it('مستخدم تاني على نفس الموعد بياخد "الموعد اتحجز"', () => {
    const slots = freshSlots();
    const slot = slots.find((s) => s.status === 'available');

    const first = processBookingAttempt({
      slots,
      existingBookings: [],
      slotId: slot.id,
      user: USER,
      todayStr: getTodayStr(),
    });
    expect(first.ok).toBe(true);
    expect(first.updatedSlot.status).toBe('booked');

    const second = processBookingAttempt({
      slots: first.updatedSlots,
      existingBookings: [first.bookingRecord],
      slotId: slot.id,
      user: OTHER,
      todayStr: getTodayStr(),
    });
    expect(second.ok).toBe(false);
    expect(second.code).toBe('ALREADY_BOOKED');
    expect(second.error).toBe('الموعد اتحجز');
  });

  it('نفس المستخدم ما يعملش حجزين لنفس الموعد', () => {
    const slots = freshSlots();
    const slot = slots.find((s) => s.status === 'available');
    const first = processBookingAttempt({
      slots,
      existingBookings: [],
      slotId: slot.id,
      user: USER,
      todayStr: getTodayStr(),
    });
    const again = processBookingAttempt({
      slots: first.updatedSlots,
      existingBookings: [first.bookingRecord],
      slotId: slot.id,
      user: USER,
      todayStr: getTodayStr(),
    });
    // المحاولة التانية لنفس المستخدم بتترفض وما بتعملش حجز تاني
    expect(again.ok).toBe(false);
    expect(again.updatedSlots).toBeUndefined();
    expect(again.bookingRecord).toBeUndefined();
  });

  it('الحجز من غير حساب مرفوض', () => {
    const slots = freshSlots();
    const slot = slots.find((s) => s.status === 'available');
    const result = processBookingAttempt({
      slots,
      existingBookings: [],
      slotId: slot.id,
      user: null,
      todayStr: getTodayStr(),
    });
    expect(result.ok).toBe(false);
    expect(result.code).toBe('AUTH_REQUIRED');
  });
});

describe('الانضمام لتقسيمة مفتوحة', () => {
  it('بيحترم الحكم والتصوير بتوع صاحب الحجز وبيضيف لاعب واحد', () => {
    const slots = freshSlots();
    const openSlot = slots.find((s) => s.status === 'needs_players' && !s.hasReferee);
    const before = openSlot.joinedPlayers.length;

    const result = processBookingAttempt({
      slots,
      existingBookings: [],
      slotId: openSlot.id,
      user: USER,
      hasReferee: true,
      isFilmed: true,
      bookingType: 'join_spot',
      todayStr: getTodayStr(),
    });

    expect(result.ok).toBe(true);
    expect(result.updatedSlot.hasReferee).toBe(openSlot.hasReferee);
    expect(result.updatedSlot.isFilmed).toBe(openSlot.isFilmed);
    expect(result.updatedSlot.joinedPlayers).toHaveLength(before + 1);
    expect(result.bookingRecord.totalPrice).toBeGreaterThan(0);
  });
});
