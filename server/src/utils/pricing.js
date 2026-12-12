export const FORMATS = [
  { id: '5v5', label: '5 ضد 5', totalPlayers: 10, morningPrice: 250, eveningPrice: 350 },
  { id: '7v7', label: '7 ضد 7', totalPlayers: 14, morningPrice: 400, eveningPrice: 550 },
  { id: '8v8', label: '8 ضد 8', totalPlayers: 16, morningPrice: 500, eveningPrice: 650 },
  { id: '11v11', label: '11 ضد 11', totalPlayers: 22, morningPrice: 850, eveningPrice: 1150 },
];

export const REFEREE_FEE = 150;
export const FILMING_FEE = 200;
export const EVENING_START_HOUR = 17;

// السيرفر بيشتغل بتوقيت UTC، والموقع كله بتوقيت مصر — بنحسب «دلوقتي» في القاهرة صريح
// عشان مقارنة المواعيد ما تفرقش ساعتين في الشتا ولا في الصيف (التوقيت الصيفي)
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
  const parts = APP_TZ_FORMATTER.formatToParts(now)
    .reduce((acc, part) => {
      acc[part.type] = part.value;
      return acc;
    }, {});

  return {
    dateStr: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
  };
}

export function toLocalDateStr(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatHourLabel(hour) {
  const h = Number(hour) % 24;
  const period = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${period}`;
}

export function getFormatMeta(formatId = '5v5') {
  return FORMATS.find((f) => f.id === formatId) || FORMATS[0];
}

export function calculateServerBookingPrice({
  format = '5v5',
  startHour = 18,
  hasReferee = false,
  isFilmed = false,
  customBasePrice = null,
}) {
  const formatObj = getFormatMeta(format);
  const evening = Number(startHour) >= EVENING_START_HOUR;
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
