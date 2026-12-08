export const FORMATS = [
  { id: '5v5', label: '5 ضد 5', totalPlayers: 10, morningPrice: 250, eveningPrice: 350 },
  { id: '7v7', label: '7 ضد 7', totalPlayers: 14, morningPrice: 400, eveningPrice: 550 },
  { id: '8v8', label: '8 ضد 8', totalPlayers: 16, morningPrice: 500, eveningPrice: 650 },
  { id: '11v11', label: '11 ضد 11', totalPlayers: 22, morningPrice: 850, eveningPrice: 1150 },
];

export const GOVERNORATES = [
  'الكل',
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'القليوبية',
  'الدقهلية',
];

export const REFEREE_FEE = 150;
export const FILMING_FEE = 200;

// Evening starts at 17:00 (5:00 PM) when stadium floodlights turn on
export const EVENING_START_HOUR = 17;

export const SAMPLE_PLAYERS = [
  {
    id: 'u-101',
    name: 'أحمد تريكة',
    handle: '@ahmed_treka10',
    position: 'صانع ألعاب',
    rating: 4.9,
    matchesPlayed: 42,
    avatarBg: '#16a34a',
  },
  {
    id: 'u-102',
    name: 'كريم شريف',
    handle: '@karim_gk',
    position: 'حارس مرمى',
    rating: 4.7,
    matchesPlayed: 29,
    avatarBg: '#eab308',
  },
  {
    id: 'u-103',
    name: 'مصطفى زيزو',
    handle: '@zizo_wing',
    position: 'جناح أيمن',
    rating: 4.8,
    matchesPlayed: 55,
    avatarBg: '#0ea5e9',
  },
  {
    id: 'u-104',
    name: 'عمر جابر',
    handle: '@omar_def',
    position: 'مدافع',
    rating: 4.6,
    matchesPlayed: 31,
    avatarBg: '#f97316',
  },
  {
    id: 'u-105',
    name: 'يوسف حازم',
    handle: '@youssef_9',
    position: 'مهاجم صريح',
    rating: 4.8,
    matchesPlayed: 37,
    avatarBg: '#a855f7',
  },
  {
    id: 'u-106',
    name: 'طارق حامد',
    handle: '@tarek_mid',
    position: 'وسط مدافع',
    rating: 4.9,
    matchesPlayed: 64,
    avatarBg: '#ef4444',
  },
  {
    id: 'u-107',
    name: 'بلال صلاح',
    handle: '@belal_s',
    position: 'ظهير أيسر',
    rating: 4.5,
    matchesPlayed: 19,
    avatarBg: '#14b8a6',
  },
  {
    id: 'u-108',
    name: 'مروان عادل',
    handle: '@marwan_st',
    position: 'مهاجم',
    rating: 4.7,
    matchesPlayed: 25,
    avatarBg: '#3b82f6',
  },
];

export const PITCHES = [
  {
    id: 'pitch-nasr-arena',
    name: 'أرينا مدينة نصر - ملعب أبطال',
    governorate: 'القاهرة',
    address: 'شارع يوسف عباس، بجوار ستاد القاهرة، مدينة نصر',
    mapUrl: 'https://maps.google.com/?q=Cairo+Stadium+Nasr+City',
    surface: 'نجيل صناعي FIFA Quality Pro',
    floodlights: 'كشافات LED 1200 لوكس',
    rating: 4.9,
    formats: ['5v5', '7v7'],
    amenities: ['غرف ملابس', 'كافيه', 'باركنج', 'كاميرات تصوير'],
  },
  {
    id: 'pitch-zayed-turf',
    name: 'ستاد الشيخ زايد تورف',
    governorate: 'الجيزة',
    address: 'المحور المركزي، الحي السادس، الشيخ زايد',
    mapUrl: 'https://maps.google.com/?q=Sheikh+Zayed+City+Giza',
    surface: 'نجيل هجين احترافي',
    floodlights: 'إضاءة ليلية شاملة',
    rating: 4.8,
    formats: ['7v7', '8v8', '11v11'],
    amenities: ['مدرجات', 'حكام معتمدين', 'بث وتصوير HD', 'إسعافات أولية'],
  },
  {
    id: 'pitch-smouha-club',
    name: 'ملاعب سبورتنج سموحة',
    governorate: 'الإسكندرية',
    address: 'شارع فوزي معاذ، سموحة، الإسكندرية',
    mapUrl: 'https://maps.google.com/?q=Smouha+Alexandria',
    surface: 'نجيل صناعي الجيل الخامس',
    floodlights: 'كشافات ليلية مانعة للتوهج',
    rating: 4.7,
    formats: ['5v5', '8v8'],
    amenities: ['دش ساخن', 'شاشة عرض', 'كاميرات تحليل'],
  },
  {
    id: 'pitch-maadi-legend',
    name: 'ملعب المعادي ليجندز',
    governorate: 'القاهرة',
    address: 'كورنيش النيل، دجلة المعادي، القاهرة',
    mapUrl: 'https://maps.google.com/?q=Maadi+Degla+Cairo',
    surface: 'نجيل أوروبي ناعم',
    floodlights: 'كشافات 1000 لوكس',
    rating: 4.8,
    formats: ['5v5', '11v11'],
    amenities: ['باركنج مجاني', 'كافيه رياضي', 'تأجير أحذية'],
  },
];

// Slot templates across hours for each day
const TIME_TEMPLATES = [
  { startHour: 10, endHour: 11 }, // صباحي
  { startHour: 14, endHour: 15 }, // صباحي/ظهيرة
  { startHour: 18, endHour: 19 }, // مسائي
  { startHour: 20, endHour: 21 }, // مسائي
  { startHour: 22, endHour: 23 }, // مسائي
];

export function formatHourLabel(hour) {
  const period = hour < 12 ? 'ص' : 'م';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${period}`;
}

export function generateInitialSlots(weekDates) {
  const slots = [];

  weekDates.forEach((dayObj, dayIdx) => {
    PITCHES.forEach((pitch, pitchIdx) => {
      TIME_TEMPLATES.forEach((timeTpl, timeIdx) => {
        const formatId = pitch.formats[(dayIdx + timeIdx + pitchIdx) % pitch.formats.length];
        const formatObj = FORMATS.find((f) => f.id === formatId);
        const totalCap = formatObj.totalPlayers;

        // Deterministic mix of available, booked, and needs-players lobbies
        const seed = (dayIdx * 7 + pitchIdx * 5 + timeIdx * 3) % 10;
        let status = 'available';
        let joinedPlayers = [];
        let hasReferee = false;
        let isFilmed = false;

        if (seed === 1 || seed === 6) {
          status = 'booked';
          joinedPlayers = SAMPLE_PLAYERS.slice(0, Math.min(totalCap, 6));
          hasReferee = seed === 1;
          isFilmed = seed === 6;
        } else if (seed === 2 || seed === 5 || seed === 8) {
          status = 'needs_players';
          // Keep 1 to 3 spots open so user can join!
          const neededCount = (seed % 3) + 1;
          const filledCount = Math.max(2, totalCap - neededCount);
          joinedPlayers = Array.from({ length: filledCount }, (_, idx) => {
            const base = SAMPLE_PLAYERS[idx % SAMPLE_PLAYERS.length];
            return {
              ...base,
              id: `${base.id}-${dayIdx}-${pitchIdx}-${timeIdx}-${idx}`,
            };
          });
          hasReferee = seed === 2 || seed === 8;
          isFilmed = seed === 5 || seed === 8;
        }

        const slotId = `${dayObj.dateStr}__${pitch.id}__${timeTpl.startHour}`;

        slots.push({
          id: slotId,
          dateStr: dayObj.dateStr,
          pitchId: pitch.id,
          format: formatId,
          startHour: timeTpl.startHour,
          endHour: timeTpl.endHour,
          status, // 'available' | 'needs_players' | 'booked'
          totalCapacity: totalCap,
          joinedPlayers,
          hasReferee,
          isFilmed,
          bookedByUserId: status === 'booked' ? 'external-user' : null,
          chatMessages:
            status === 'needs_players'
              ? [
                  {
                    id: `m-${slotId}-1`,
                    senderName: joinedPlayers[0]?.name || 'أحمد تريكة',
                    senderHandle: joinedPlayers[0]?.handle || '@ahmed_treka10',
                    text: `أهلاً بالكباتن! الماتش في ${pitch.name} ومحتاجين ${totalCap - joinedPlayers.length} لعيبة يكملوا التقسيمة.`,
                    time: 'منذ 15 دقيقة',
                  },
                  {
                    id: `m-${slotId}-2`,
                    senderName: joinedPlayers[1]?.name || 'كريم شريف',
                    senderHandle: joinedPlayers[1]?.handle || '@karim_gk',
                    text: 'أنا واقف جول بإذن الله، ياريت كل واحد يجيب تيشيرت غامق وفاتح.',
                    time: 'منذ 8 دقائق',
                  },
                ]
              : [
                  {
                    id: `m-${slotId}-init`,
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

  return slots;
}
