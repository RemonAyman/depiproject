import Slot from '../models/Slot.js';
import Pitch from '../models/Pitch.js';
import { getFormatMeta, nowInAppTz } from './pricing.js';

// نفس مواعيد التشغيل اللي الملاعب بتتفتح فيها
const TIME_TEMPLATES = [
  { startHour: 10, endHour: 11 },
  { startHour: 14, endHour: 15 },
  { startHour: 18, endHour: 19 },
  { startHour: 20, endHour: 21 },
  { startHour: 22, endHour: 23 },
];

const DAYS_AHEAD = 7;

function addDaysToStr(dateStr, days) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/**
 * بيضمن إن كل ملعب عنده مواعيد من النهاردة لحد +7 أيام.
 * بيشتغل مع كل فتح لصفحة «احجز ميعاد» وكمان مع تشغيل السيرفر،
 * وبيضيف الناقص بس — مش بيلمس أي موعد قديم ولا حجز موجود.
 */
export async function ensureUpcomingSlots({ days = DAYS_AHEAD } = {}) {
  const today = nowInAppTz().dateStr;
  const dates = [];
  for (let i = 0; i < days; i++) dates.push(addDaysToStr(today, i));

  const pitches = await Pitch.find({}).select('owner ownerPhone formats pitchSize').lean();
  if (pitches.length === 0) return { created: 0, dates };

  const existing = await Slot.find({ dateStr: { $in: dates } })
    .select('pitch dateStr startHour')
    .lean();
  const have = new Set(existing.map((s) => `${String(s.pitch)}|${s.dateStr}|${s.startHour}`));

  const bulk = [];
  dates.forEach((dateStr, dayIdx) => {
    pitches.forEach((pitch, pitchIdx) => {
      if (!pitch.owner) return; // الموعد لازم يكون ليه صاحب ملعب
      const formats = pitch.formats?.length ? pitch.formats : [pitch.pitchSize || '5v5'];
      TIME_TEMPLATES.forEach((tpl, timeIdx) => {
        if (have.has(`${String(pitch._id)}|${dateStr}|${tpl.startHour}`)) return;
        const formatId = formats[(dayIdx + timeIdx + pitchIdx) % formats.length];
        const meta = getFormatMeta(formatId);
        bulk.push({
          pitch: pitch._id,
          owner: pitch.owner,
          ownerPhone: pitch.ownerPhone || '',
          dateStr,
          startHour: tpl.startHour,
          endHour: tpl.endHour,
          format: meta.id,
          price: null,
          status: 'available',
          totalCapacity: meta.totalPlayers,
          hasReferee: false,
          isFilmed: false,
          joinedPlayers: [],
          chatMessages: [
            {
              id: `m-${dateStr}-${pitchIdx}-${tpl.startHour}-init`,
              senderName: 'إدارة الملعب',
              senderHandle: '@mal3ab_admin',
              text: 'مرحباً! يمكنك التنسيق مع باقي اللاعبين هنا فور تأكيد الحجز.',
              time: 'الآن',
            },
          ],
        });
      });
    });
  });

  if (bulk.length > 0) {
    // ordered:false عشان لو حصل تعارض على موعد موجود، الباقي يكمل عادي
    await Slot.insertMany(bulk, { ordered: false }).catch(() => {});
  }

  return { created: bulk.length, dates };
}
