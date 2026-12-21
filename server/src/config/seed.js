import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Pitch from '../models/Pitch.js';
import Slot from '../models/Slot.js';
import Booking from '../models/Booking.js';
import { getFormatMeta, nowInAppTz } from '../utils/pricing.js';

const TIME_TEMPLATES = [
  { startHour: 10, endHour: 11 },
  { startHour: 14, endHour: 15 },
  { startHour: 18, endHour: 19 },
  { startHour: 20, endHour: 21 },
  { startHour: 22, endHour: 23 },
];

async function syncBookingIndexesSafely() {
  try {
    const indexes = await Booking.collection.indexes();
    const oldIdx = indexes.find(
      (idx) =>
        idx.name === 'fieldId_1_date_1_time_1' &&
        idx.partialFilterExpression?.bookingType !== 'full'
    );
    if (oldIdx) {
      await Booking.collection.dropIndex('fieldId_1_date_1_time_1');
    }
    await Booking.syncIndexes();
  } catch (err) {
    console.warn('Booking index sync note:', err.message);
  }
}

export async function ensureSeedData() {
  await syncBookingIndexesSafely();

  const ownerEmail = (process.env.OWNER_EMAIL || 'owner@mal3ab.app').toLowerCase();
  const defaultOwnerPhone = process.env.OWNER_PHONE || '01012345678';

  let mainOwner = await User.findOne({ email: ownerEmail });
  if (!mainOwner) {
    mainOwner = await User.create({
      name: process.env.OWNER_NAME || 'صاحب ملعب النصر',
      email: ownerEmail,
      phone: defaultOwnerPhone,
      password: await bcrypt.hash(process.env.OWNER_PASSWORD || 'Owner@123', 12),
      role: 'owner',
      fieldName: 'أرينا مدينة نصر - ملعب أبطال',
      city: 'القاهرة',
      address: 'شارع يوسف عباس، بجوار ستاد القاهرة، مدينة نصر',
    });
  } else if (!mainOwner.phone) {
    mainOwner.phone = defaultOwnerPhone;
    await mainOwner.save();
  }

  // Ensure seeded secondary owners exist so different pitches can have distinct owners & phones
  const secondaryOwnersSpec = [
    {
      name: 'إدارة ستاد الشيخ زايد',
      email: 'zayed@mal3ab.app',
      phone: '01123456789',
      fieldName: 'ستاد الشيخ زايد تورف',
      city: 'الجيزة',
      address: 'المحور المركزي، الحي السادس، الشيخ زايد',
    },
    {
      name: 'إدارة ملاعب سبورتنج سموحة',
      email: 'smouha@mal3ab.app',
      phone: '01234567890',
      fieldName: 'ملاعب سبورتنج سموحة',
      city: 'الإسكندرية',
      address: 'شارع فوزي معاذ، سموحة، الإسكندرية',
    },
    {
      name: 'إدارة ملعب المعادي ليجندز',
      email: 'maadi@mal3ab.app',
      phone: '01555551234',
      fieldName: 'ملعب المعادي ليجندز',
      city: 'القاهرة',
      address: 'كورنيش النيل، دجلة المعادي، القاهرة',
    },
  ];

  const ownersByEmail = new Map([[ownerEmail, mainOwner]]);
  for (const spec of secondaryOwnersSpec) {
    let u = await User.findOne({ email: spec.email });
    if (!u) {
      u = await User.create({
        ...spec,
        password: await bcrypt.hash(process.env.OWNER_PASSWORD || 'Owner@123', 12),
        role: 'owner',
      });
    }
    ownersByEmail.set(spec.email, u);
  }

  // Seed pitches only if none exist (preserving existing user data)
  let pitches = await Pitch.find({});
  if (pitches.length === 0) {
    const seedPitches = [
      {
        name: 'أرينا مدينة نصر - ملعب أبطال',
        governorate: 'القاهرة',
        district: 'مدينة نصر',
        address: 'شارع يوسف عباس، بجوار ستاد القاهرة، مدينة نصر',
        mapUrl: 'https://maps.google.com/?q=Cairo+Stadium+Nasr+City',
        surface: 'نجيل صناعي FIFA Quality Pro',
        turfType: 'artificial',
        floodlights: 'كشافات LED 1200 لوكس',
        rating: 4.9,
        reviewsCount: 142,
        distanceKm: 1.8,
        pitchSize: '5v5',
        formats: ['5v5', '7v7'],
        pricePerHour: 350,
        amenities: ['غرف ملابس', 'كافيه', 'باركنج', 'كاميرات تصوير'],
        imageUrl: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
        coordinates: { lat: 30.0561, lng: 31.3301 },
        owner: mainOwner._id,
        ownerPhone: mainOwner.phone,
      },
      {
        name: 'ستاد الشيخ زايد تورف',
        governorate: 'الجيزة',
        district: 'الشيخ زايد',
        address: 'المحور المركزي، الحي السادس، الشيخ زايد',
        mapUrl: 'https://maps.google.com/?q=Sheikh+Zayed+City+Giza',
        surface: 'نجيل هجين احترافي',
        turfType: 'natural',
        floodlights: 'إضاءة ليلية شاملة',
        rating: 4.8,
        reviewsCount: 98,
        distanceKm: 13.4,
        pitchSize: '7v7',
        formats: ['7v7', '8v8', '11v11'],
        pricePerHour: 550,
        amenities: ['مدرجات', 'حكام معتمدين', 'بث وتصوير HD', 'إسعافات أولية'],
        imageUrl: 'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=800&q=80',
        coordinates: { lat: 30.0385, lng: 30.9854 },
        owner: ownersByEmail.get('zayed@mal3ab.app')._id,
        ownerPhone: ownersByEmail.get('zayed@mal3ab.app').phone,
      },
      {
        name: 'ملاعب سبورتنج سموحة',
        governorate: 'الإسكندرية',
        district: 'سموحة',
        address: 'شارع فوزي معاذ، سموحة، الإسكندرية',
        mapUrl: 'https://maps.google.com/?q=Smouha+Alexandria',
        surface: 'نجيل صناعي الجيل الخامس',
        turfType: 'artificial',
        floodlights: 'كشافات ليلية مانعة للتوهج',
        rating: 4.7,
        reviewsCount: 76,
        distanceKm: 3.1,
        pitchSize: '5v5',
        formats: ['5v5', '8v8'],
        pricePerHour: 350,
        amenities: ['دش ساخن', 'شاشة عرض', 'كاميرات تحليل'],
        imageUrl: 'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=800&q=80',
        coordinates: { lat: 31.2156, lng: 29.9553 },
        owner: ownersByEmail.get('smouha@mal3ab.app')._id,
        ownerPhone: ownersByEmail.get('smouha@mal3ab.app').phone,
      },
      {
        name: 'ملعب المعادي ليجندز',
        governorate: 'القاهرة',
        district: 'المعادي',
        address: 'كورنيش النيل، دجلة المعادي، القاهرة',
        mapUrl: 'https://maps.google.com/?q=Maadi+Degla+Cairo',
        surface: 'نجيل أوروبي ناعم',
        turfType: 'natural',
        floodlights: 'كشافات 1000 لوكس',
        rating: 4.8,
        reviewsCount: 83,
        distanceKm: 5.6,
        pitchSize: '5v5',
        formats: ['5v5', '11v11'],
        pricePerHour: 350,
        amenities: ['باركنج مجاني', 'كافيه رياضي', 'تأجير أحذية'],
        imageUrl: 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
        coordinates: { lat: 29.9602, lng: 31.2569 },
        owner: ownersByEmail.get('maadi@mal3ab.app')._id,
        ownerPhone: ownersByEmail.get('maadi@mal3ab.app').phone,
      },
    ];
    pitches = await Pitch.insertMany(seedPitches);
  } else {
    // Backfill owner/ownerPhone on any legacy pitches without deleting existing data
    for (const pitch of pitches) {
      let dirty = false;
      if (!pitch.owner) {
        pitch.owner = mainOwner._id;
        dirty = true;
      }
      if (!pitch.ownerPhone) {
        const pitchOwner = await User.findById(pitch.owner);
        pitch.ownerPhone = pitchOwner?.phone || defaultOwnerPhone;
        dirty = true;
      }
      if (!pitch.governorate) {
        pitch.governorate = 'القاهرة';
        dirty = true;
      }
      if (!pitch.formats || pitch.formats.length === 0) {
        pitch.formats = [pitch.pitchSize || '5v5'];
        dirty = true;
      }
      if (dirty) await pitch.save();
    }
  }

  // المواعيد: بنولّد 7 أيام قدام لكل ملعب اللي مش موجود، عشان صفحة الحجز تفضل شغالة
  // (المولّد بيشتغل مع كل تشغيل للسيرفر، وبيضيف الناقص بس — مش بيلمس أي موعد قديم)
  if (pitches.length > 0) {
    const todayStr = nowInAppTz().dateStr;
    const upcomingDates = [];
    for (let dayIdx = 0; dayIdx < 7; dayIdx++) upcomingDates.push(addDaysToStr(todayStr, dayIdx));

    const existing = await Slot.find({ dateStr: { $in: upcomingDates } })
      .select('pitch dateStr startHour')
      .lean();
    const have = new Set(
      existing.map((s) => `${String(s.pitch)}|${s.dateStr}|${s.startHour}`)
    );

    const bulkSlots = [];
    upcomingDates.forEach((dateStr, dayIdx) => {
      pitches.forEach((pitch, pitchIdx) => {
        const formats = pitch.formats?.length ? pitch.formats : [pitch.pitchSize || '5v5'];
        TIME_TEMPLATES.forEach((tpl, timeIdx) => {
          if (have.has(`${String(pitch._id)}|${dateStr}|${tpl.startHour}`)) return;
          const formatId = formats[(dayIdx + timeIdx + pitchIdx) % formats.length];
          const meta = getFormatMeta(formatId);
          bulkSlots.push({
            pitch: pitch._id,
            owner: pitch.owner || mainOwner._id,
            ownerPhone: pitch.ownerPhone || defaultOwnerPhone,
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

    if (bulkSlots.length > 0) {
      await Slot.insertMany(bulkSlots, { ordered: false }).catch(() => {});
    }
  }
}

// يوم زيادة على تاريخ مكتوب yyyy-mm-dd من غير مشاكل التوقيت
function addDaysToStr(dateStr, days) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}
