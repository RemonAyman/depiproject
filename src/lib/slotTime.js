/**
 * حساب «دلوقتي» بتوقيت مصر، بنفس الطريقة اللي السيرفر بيحسب بيها.
 * الفرق بين توقيت جهاز المستخدم وتوقيت القاهرة بيخلّي موعد عدّى يبان متاح،
 * عشان كده كل المقارنات هنا بتتحسب على توقيت القاهرة صريح.
 */
export const APP_TIMEZONE = 'Africa/Cairo';

const APP_TZ_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: APP_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

export function nowInAppTz(now = new Date()) {
  const parts = APP_TZ_FORMATTER.formatToParts(now).reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {});

  return {
    dateStr: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
  };
}

/**
 * الموعد عدّى لو تاريخه فات، أو تاريخه النهاردة وساعته بدأت خلاص.
 * الساعة 24 و25 معناها 12 و1 بعد منتصف الليل، فبتتحسب على اليوم اللي بعده.
 */
export function isPastSlotMoment(dateStr, hour, now = new Date()) {
  if (!dateStr) return false;
  const { dateStr: todayStr, hour: nowHour } = nowInAppTz(now);
  if (String(dateStr) < todayStr) return true;
  if (String(dateStr) > todayStr) return false;
  return Number(hour) <= nowHour;
}

/** أول ساعة لسه ما عدّتش من قايمة ساعات، أو null لو كلها عدّت. */
export function nextBookableHour(hours, dateStr, now = new Date()) {
  return hours.find((h) => !isPastSlotMoment(dateStr, h, now)) ?? null;
}
