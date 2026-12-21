import Resource from '../models/Resource.js';

/**
 * قواعد التسعير الافتراضية لصاحب الملعب — نفس القيم اللي لوحة صاحب الملعب
 * بتشتغل بيها (src/sections/owner/data/mockData.js) عشان اللي يشوفه صاحب
 * الملعب هو نفسه اللي اللاعب بيدفعه.
 */
export const DEFAULT_PRICING_RULES = {
  deadHours: { enabled: true, startHour: 9, endHour: 15, discountPercent: 30 },
  peakHours: { enabled: false, startHour: 19, endHour: 23, surchargePercent: 15 },
  lateNight: { enabled: false, startHour: 24, endHour: 25, discountPercent: 15 },
};

export function normalizePricingRules(rules) {
  const r = rules && typeof rules === 'object' ? rules : {};
  return {
    deadHours: { ...DEFAULT_PRICING_RULES.deadHours, ...(r.deadHours || {}) },
    peakHours: { ...DEFAULT_PRICING_RULES.peakHours, ...(r.peakHours || {}) },
    lateNight: { ...DEFAULT_PRICING_RULES.lateNight, ...(r.lateNight || {}) },
  };
}

/**
 * نفس حساب سعر الساعة اللي في لوحة صاحب الملعب (owner/utils/bookingEngine.js).
 * بيرجع السعر النهائي بعد قواعد التسعير الديناميكي.
 */
export function calculateHourlyPrice(basePrice, hour, rules) {
  const r = normalizePricingRules(rules);
  const base = Number(basePrice) > 0 ? Number(basePrice) : 0;
  const h = Number(hour);

  if (r.deadHours.enabled && h >= r.deadHours.startHour && h <= r.deadHours.endHour) {
    const discount = Number(r.deadHours.discountPercent) || 0;
    return {
      hourlyPrice: Math.round(base * (1 - discount / 100)),
      badge: `خصم ساعات ميتة -${discount}%`,
      ruleType: 'dead',
    };
  }
  if (r.peakHours.enabled && h >= r.peakHours.startHour && h <= r.peakHours.endHour) {
    const surcharge = Number(r.peakHours.surchargePercent) || 0;
    return {
      hourlyPrice: Math.round(base * (1 + surcharge / 100)),
      badge: `سعر الذروة +${surcharge}%`,
      ruleType: 'peak',
    };
  }
  if (r.lateNight.enabled && h >= r.lateNight.startHour && h <= r.lateNight.endHour) {
    const discount = Number(r.lateNight.discountPercent) || 0;
    return {
      hourlyPrice: Math.round(base * (1 - discount / 100)),
      badge: `عرض منتصف الليل -${discount}%`,
      ruleType: 'late',
    };
  }
  return { hourlyPrice: base, badge: null, ruleType: 'standard' };
}

/** قواعد التسعير المحفوظة لكل صاحب ملعب (المفتاح = id صاحب الملعب) */
export async function loadPricingRulesByOwner(ownerIds) {
  const ids = [...new Set((ownerIds || []).filter(Boolean).map(String))];
  if (ids.length === 0) return new Map();
  const docs = await Resource.find({ collection: 'ownerState', user: { $in: ids } }).lean();
  const map = new Map();
  for (const doc of docs) {
    map.set(String(doc.user), normalizePricingRules(doc.data?.pricingRules));
  }
  return map;
}

export function rulesForOwner(map, ownerId) {
  if (!map || !ownerId) return normalizePricingRules(null);
  return map.get(String(ownerId)) || normalizePricingRules(null);
}
