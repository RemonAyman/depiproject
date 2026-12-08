/**
 * جسر البيانات بين أجزاء الموقع:
 * الحجز اللي اللاعب بيعمله في الموقع (صفحة الحجز أو صفحة المواعيد) بيتخزن في localStorage،
 * والجزئين التانيين (تقسيم الفاتورة + لوحة صاحب الملعب) بيقروا منه.
 */

export const DEPI_BOOKINGS_KEY = 'malabak_bookings';
export const SLOTS_STORAGE_KEY = 'mal3ab_bookings_v1';

function readArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** "7:00 م" -> 19 | "12:00 ص" -> 0 | "4:00 م" -> 16 */
export function hourFromLabel(label) {
  const text = String(label || '');
  const num = Number((text.match(/\d+/) || [])[0]);
  if (!Number.isFinite(num)) return 18;
  const normalized = num % 12;
  if (text.includes('ص')) return normalized;
  if (text.includes('م')) return normalized + 12;
  return num;
}

/** 19 -> "7:00 م" */
export function labelFromHour(hour) {
  const h = Number(hour) % 24;
  const normalized = h % 12 === 0 ? 12 : h % 12;
  return `${normalized}:00 ${h < 12 ? 'ص' : 'م'}`;
}

/**
 * كل الحجوزات اللي اللاعب عملها على الموقع، بشكل موحّد.
 * { id, pitchName, date, hour, timeLabel, total, organizerName, phone, source }
 */
export function readSiteBookings() {
  const fromBookingPage = readArray(DEPI_BOOKINGS_KEY).map((b) => ({
    id: b.id,
    pitchName: b.fieldName || 'ملعب من الموقع',
    date: b.date || '',
    hour: hourFromLabel(b.time),
    timeLabel: b.time || '',
    total: Number(b.price) || 0,
    organizerName: b.playerName || '',
    phone: b.playerPhone || '',
    email: b.playerEmail || '',
    paymentMethod: b.paymentMethod || 'cash',
    proofImage: b.proofImage || '',
    proofName: b.proofName || '',
    source: 'صفحة الحجز',
  }));

  const fromSlotsPage = readArray(SLOTS_STORAGE_KEY).map((b) => ({
    id: b.id,
    pitchName: b.pitchName || pitchNameForSlot(b.pitchId),
    date: b.dateStr || '',
    hour: Number(b.startHour) || 18,
    timeLabel: `${labelFromHour(b.startHour)} - ${labelFromHour((b.startHour || 18) + 1)}`,
    total: Number(b.totalPrice) || 0,
    organizerName: b.userName || '',
    phone: '',
    email: b.userEmail || '',
    paymentMethod: 'cash',
    proofImage: '',
    proofName: '',
    source: 'صفحة المواعيد',
  }));

  return [...fromBookingPage, ...fromSlotsPage];
}

/** أسماء ملاعب صفحة المواعيد (بنجيبها من داتا القسم نفسه) */
let slotsPitchNames = {};
export function registerSlotsPitches(pitches) {
  slotsPitchNames = Object.fromEntries((pitches || []).map((p) => [p.id, p.name]));
}
function pitchNameForSlot(pitchId) {
  return slotsPitchNames[pitchId] || 'ملعب من صفحة المواعيد';
}

/**
 * بتحوّل حجوزات الموقع لملاعب وحجوزات بصيغة لوحة صاحب الملعب،
 * عشان صاحب الملعب يشوف الحجوزات اللي جاية من اللاعبين.
 */
export function buildOwnerSeedFromSite() {
  const siteBookings = readSiteBookings();
  if (siteBookings.length === 0) return null;

  const pitches = [];
  const byName = new Map();
  const bookings = [];

  siteBookings.forEach((b, index) => {
    let pitch = byName.get(b.pitchName);
    if (!pitch) {
      pitch = {
        id: `site-pitch-${pitches.length + 1}`,
        name: b.pitchName,
        size: 'خماسي',
        area: 'من الموقع',
        basePrice: b.total || 400,
        source: 'الموقع',
      };
      byName.set(b.pitchName, pitch);
      pitches.push(pitch);
    }

    bookings.push({
      id: `BK-SITE-${index + 1}`,
      pitchId: pitch.id,
      date: b.date,
      hour: b.hour,
      customerName: b.organizerName || 'لاعب من الموقع',
      customerPhone: b.phone || '',
      customerEmail: b.email || '',
      source: b.source,
      paymentMethod: b.paymentMethod === 'transfer' ? 'تحويل بنكي / إنستاباي' : 'كاش في الملعب',
      proofImage: b.proofImage || '',
      proofName: b.proofName || '',
      totalPrice: b.total,
      depositPaid: Math.round(b.total * 0.35),
      status: 'confirmed',
      notes: 'حجز جاي من صفحة الحجز على الموقع',
    });
  });

  return { pitches, bookings };
}
