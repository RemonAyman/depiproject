import { describe, it, expect } from 'vitest';
import { nowInAppTz, isPastSlotMoment, nextBookableHour } from './slotTime';

// 18:45 UTC = 20:45 بتوقيت القاهرة (شتا، UTC+2)
const NOW = new Date('2026-12-12T18:45:00Z');

describe('توقيت القاهرة', () => {
  it('بيحسب التاريخ والساعة في القاهرة مش بتوقيت الجهاز', () => {
    expect(nowInAppTz(NOW)).toEqual({ dateStr: '2026-12-12', hour: 20 });
  });
});

describe('المواعيد اللي عدّت في لوحة صاحب الملعب', () => {
  it('الساعة اللي بدأت خلاص النهاردة عدّت', () => {
    expect(isPastSlotMoment('2026-12-12', 17, NOW)).toBe(true);
    expect(isPastSlotMoment('2026-12-12', 20, NOW)).toBe(true);
  });

  it('الساعة اللي لسه جاية النهاردة متاحة', () => {
    expect(isPastSlotMoment('2026-12-12', 21, NOW)).toBe(false);
    expect(isPastSlotMoment('2026-12-12', 23, NOW)).toBe(false);
  });

  it('بكرة مش فات وأمس فات', () => {
    expect(isPastSlotMoment('2026-12-13', 8, NOW)).toBe(false);
    expect(isPastSlotMoment('2026-12-11', 23, NOW)).toBe(true);
  });

  it('أول ساعة متاحة بعد 8:45 م بتبقى 9 م', () => {
    const hours = Array.from({ length: 18 }, (_, i) => i + 8);
    expect(nextBookableHour(hours, '2026-12-12', NOW)).toBe(21);
    expect(nextBookableHour(hours, '2026-12-13', NOW)).toBe(8);
  });
});
