import { getRelativeDateISO } from '../utils/formatters';

export const ALL_HOURS = Array.from({ length: 18 }, (_, i) => i + 8); // 8:00 ص -> 1:00 ص

export const TODAY = getRelativeDateISO(0);
export const TOMORROW = getRelativeDateISO(1);
export const DAY_AFTER = getRelativeDateISO(2);
// 7 أيام من النهاردة (بما فيهم النهاردة) عشان شريط الأيام في لوحة صاحب الملعب
export const UPCOMING_DAYS = Array.from({ length: 7 }, (_, i) => getRelativeDateISO(i));

export const defaultPricingRules = {
  deadHours: {
    enabled: true,
    startHour: 9,
    endHour: 15,
    discountPercent: 30,
  },
  peakHours: {
    enabled: false,
    startHour: 19,
    endHour: 23,
    surchargePercent: 15,
  },
  lateNight: {
    enabled: false,
    startHour: 24,
    endHour: 25,
    discountPercent: 15,
  },
};

export const defaultDepositSettings = {
  depositPercent: 35,
  freeCancelHours: 6,
  pendingHoldMinutes: 30,
  autoPromoteWaitlist: true,
};
