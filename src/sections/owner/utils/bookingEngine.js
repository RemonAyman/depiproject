/**
 * Calculate the effective hourly price for a pitch at a given hour
 * using the owner's active dynamic pricing rules.
 */
export function calculateSlotPrice(basePrice, hour, pricingRules) {
  let finalPrice = basePrice;
  let badge = null;
  let ruleType = 'standard';

  if (
    pricingRules.deadHours.enabled &&
    hour >= pricingRules.deadHours.startHour &&
    hour <= pricingRules.deadHours.endHour
  ) {
    const discount = pricingRules.deadHours.discountPercent;
    finalPrice = Math.round(basePrice * (1 - discount / 100));
    badge = `خصم ساعات ميتة -${discount}%`;
    ruleType = 'dead';
  } else if (
    pricingRules.peakHours.enabled &&
    hour >= pricingRules.peakHours.startHour &&
    hour <= pricingRules.peakHours.endHour
  ) {
    const surcharge = pricingRules.peakHours.surchargePercent;
    finalPrice = Math.round(basePrice * (1 + surcharge / 100));
    badge = `سعر الذروة +${surcharge}%`;
    ruleType = 'peak';
  } else if (
    pricingRules.lateNight.enabled &&
    hour >= pricingRules.lateNight.startHour &&
    hour <= pricingRules.lateNight.endHour
  ) {
    const discount = pricingRules.lateNight.discountPercent;
    finalPrice = Math.round(basePrice * (1 - discount / 100));
    badge = `عرض منتصف الليل -${discount}%`;
    ruleType = 'late';
  }

  return {
    basePrice,
    finalPrice,
    badge,
    ruleType,
  };
}

/**
 * Double-booking prevention engine.
 * Checks if a pitch + date + hour already has an active (non-cancelled) booking.
 * Also suggests nearest available slots on the same pitch or other pitches.
 */
export function checkBookingConflict({
  bookings,
  pitches,
  pitchId,
  date,
  hour,
  allHours,
}) {
  const existing = bookings.find(
    (b) =>
      b.pitchId === pitchId &&
      b.date === date &&
      b.hour === Number(hour) &&
      b.status !== 'cancelled'
  );

  if (!existing) {
    return { hasConflict: false, conflictBooking: null, suggestions: [] };
  }

  const suggestions = [];

  // Suggest same pitch nearby hours
  for (const offset of [1, -1, 2, -2]) {
    const candidateHour = Number(hour) + offset;
    if (!allHours.includes(candidateHour)) continue;
    const isTaken = bookings.some(
      (b) =>
        b.pitchId === pitchId &&
        b.date === date &&
        b.hour === candidateHour &&
        b.status !== 'cancelled'
    );
    if (!isTaken) {
      const pitch = pitches.find((p) => p.id === pitchId);
      suggestions.push({
        pitchId,
        pitchName: pitch?.name || '',
        hour: candidateHour,
      });
      if (suggestions.length >= 2) break;
    }
  }

  // Suggest same hour on another pitch
  for (const pitch of pitches) {
    if (pitch.id === pitchId) continue;
    const isTaken = bookings.some(
      (b) =>
        b.pitchId === pitch.id &&
        b.date === date &&
        b.hour === Number(hour) &&
        b.status !== 'cancelled'
    );
    if (!isTaken) {
      suggestions.push({
        pitchId: pitch.id,
        pitchName: pitch.name,
        hour: Number(hour),
      });
    }
  }

  return {
    hasConflict: true,
    conflictBooking: existing,
    suggestions: suggestions.slice(0, 3),
  };
}
