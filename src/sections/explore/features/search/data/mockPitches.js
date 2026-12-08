import { addDays, format } from 'date-fns';
import { DEFAULT_PAGE_SIZE } from '../constants/searchOptions';

const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');

export const MOCK_PITCHES = [
  {
    id: 'pitch-1',
    name: 'ملعب النصر أرينا',
    district: 'مدينة نصر',
    address: 'شارع عباس العقاد، مدينة نصر',
    distanceKm: 1.8,
    rating: 4.9,
    reviewsCount: 142,
    turfType: 'artificial',
    pitchSize: '5v5',
    pricePerHour: 300,
    imageUrl:
      'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0561, lng: 31.3301 },
    unavailableDates: [],
  },
  {
    id: 'pitch-2',
    name: 'ستاد المعادي الرياضي',
    district: 'المعادي',
    address: 'كورنيش النيل، المعادي',
    distanceKm: 4.2,
    rating: 4.8,
    reviewsCount: 98,
    turfType: 'natural',
    pitchSize: '11v11',
    pricePerHour: 850,
    imageUrl:
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 29.9602, lng: 31.2569 },
    unavailableDates: [tomorrowStr],
  },
  {
    id: 'pitch-3',
    name: 'ملعب التجمع جول',
    district: 'التجمع الخامس',
    address: 'شارع التسعين الشمالي، التجمع الخامس',
    distanceKm: 7.5,
    rating: 4.7,
    reviewsCount: 76,
    turfType: 'artificial',
    pitchSize: '7v7',
    pricePerHour: 450,
    imageUrl:
      'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0254, lng: 31.4742 },
    unavailableDates: [],
  },
  {
    id: 'pitch-4',
    name: 'أكاديمية المهندسين برو',
    district: 'المهندسين',
    address: 'شارع جامعة الدول العربية، المهندسين',
    distanceKm: 2.3,
    rating: 4.6,
    reviewsCount: 64,
    turfType: 'artificial',
    pitchSize: '5v5',
    pricePerHour: 280,
    imageUrl:
      'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0566, lng: 31.2016 },
    unavailableDates: [],
  },
  {
    id: 'pitch-5',
    name: 'ملاعب زايد بارك',
    district: 'الشيخ زايد',
    address: 'المحور المركزي، الشيخ زايد',
    distanceKm: 13.4,
    rating: 4.9,
    reviewsCount: 185,
    turfType: 'natural',
    pitchSize: '7v7',
    pricePerHour: 520,
    imageUrl:
      'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0385, lng: 30.9854 },
    unavailableDates: [],
  },
  {
    id: 'pitch-6',
    name: 'ملعب السابع أبطال',
    district: 'مدينة نصر',
    address: 'الحي السابع، مدينة نصر',
    distanceKm: 2.9,
    rating: 4.3,
    reviewsCount: 51,
    turfType: 'artificial',
    pitchSize: '7v7',
    pricePerHour: 380,
    imageUrl:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0498, lng: 31.3451 },
    unavailableDates: [tomorrowStr],
  },
  {
    id: 'pitch-7',
    name: 'دجلة جاردنز سبورتس',
    district: 'المعادي',
    address: 'زهراء المعادي، المعادي',
    distanceKm: 5.6,
    rating: 4.5,
    reviewsCount: 83,
    turfType: 'artificial',
    pitchSize: '5v5',
    pricePerHour: 260,
    imageUrl:
      'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 29.9698, lng: 31.2935 },
    unavailableDates: [],
  },
  {
    id: 'pitch-8',
    name: 'كابيتال فوتبول كلوب',
    district: 'التجمع الخامس',
    address: 'منطقة النرجس، التجمع الخامس',
    distanceKm: 9.1,
    rating: 4.8,
    reviewsCount: 112,
    turfType: 'natural',
    pitchSize: '11v11',
    pricePerHour: 950,
    imageUrl:
      'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0085, lng: 31.4519 },
    unavailableDates: [],
  },
  {
    id: 'pitch-9',
    name: 'ملعب الترسانة السريع',
    district: 'المهندسين',
    address: 'ميدان سفنكس، المهندسين',
    distanceKm: 1.4,
    rating: 4.2,
    reviewsCount: 44,
    turfType: 'artificial',
    pitchSize: '7v7',
    pricePerHour: 400,
    imageUrl:
      'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0628, lng: 31.2089 },
    unavailableDates: [],
  },
  {
    id: 'pitch-10',
    name: 'زايد تشامبيونز',
    district: 'الشيخ زايد',
    address: 'بيفرلي هيلز، الشيخ زايد',
    distanceKm: 14.8,
    rating: 4.7,
    reviewsCount: 91,
    turfType: 'artificial',
    pitchSize: '5v5',
    pricePerHour: 320,
    imageUrl:
      'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0521, lng: 30.9612 },
    unavailableDates: [],
  },
  {
    id: 'pitch-11',
    name: 'ملعب الحديقة الدولية',
    district: 'مدينة نصر',
    address: 'الحي الثامن، مدينة نصر',
    distanceKm: 3.1,
    rating: 4.4,
    reviewsCount: 67,
    turfType: 'natural',
    pitchSize: '7v7',
    pricePerHour: 490,
    imageUrl:
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0484, lng: 31.3372 },
    unavailableDates: [],
  },
  {
    id: 'pitch-12',
    name: 'المعادي هاتريك',
    district: 'المعادي',
    address: 'شارع 9، المعادي',
    distanceKm: 3.7,
    rating: 4.6,
    reviewsCount: 72,
    turfType: 'artificial',
    pitchSize: '7v7',
    pricePerHour: 410,
    imageUrl:
      'https://images.unsplash.com/photo-1489944440615-453fc2b6a9a9?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 29.9631, lng: 31.2624 },
    unavailableDates: [],
  },
  {
    id: 'pitch-13',
    name: 'بوينت 90 فوتسال',
    district: 'التجمع الخامس',
    address: 'أمام الجامعة الأمريكية، التجمع الخامس',
    distanceKm: 10.2,
    rating: 4.5,
    reviewsCount: 59,
    turfType: 'artificial',
    pitchSize: '5v5',
    pricePerHour: 340,
    imageUrl:
      'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0209, lng: 31.4991 },
    unavailableDates: [],
  },
  {
    id: 'pitch-14',
    name: 'ملاعب النيل الكلاسيكية',
    district: 'المهندسين',
    address: 'شارع البطل أحمد عبدالعزيز، المهندسين',
    distanceKm: 1.1,
    rating: 4.8,
    reviewsCount: 130,
    turfType: 'natural',
    pitchSize: '11v11',
    pricePerHour: 780,
    imageUrl:
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0522, lng: 31.2094 },
    unavailableDates: [],
  },
  {
    id: 'pitch-15',
    name: 'وست تاون أرينا',
    district: 'الشيخ زايد',
    address: 'طريق وصلة دهشور، الشيخ زايد',
    distanceKm: 12.6,
    rating: 4.4,
    reviewsCount: 48,
    turfType: 'artificial',
    pitchSize: '11v11',
    pricePerHour: 680,
    imageUrl:
      'https://images.unsplash.com/photo-1510051640316-cee39563ddab?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 30.0159, lng: 30.9768 },
    unavailableDates: [],
  },
  {
    id: 'pitch-16',
    name: 'ملعب جزيرة الورد',
    district: 'المنصورة',
    address: 'المشاية السفلية، المنصورة',
    distanceKm: 1.5,
    rating: 4.9,
    reviewsCount: 154,
    turfType: 'natural',
    pitchSize: '11v11',
    pricePerHour: 620,
    imageUrl:
      'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 31.0442, lng: 31.3665 },
    unavailableDates: [],
  },
  {
    id: 'pitch-17',
    name: 'المنصورة أرينا خماسي',
    district: 'المنصورة',
    address: 'حي الجامعة، المنصورة',
    distanceKm: 2.1,
    rating: 4.7,
    reviewsCount: 89,
    turfType: 'artificial',
    pitchSize: '5v5',
    pricePerHour: 240,
    imageUrl:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 31.0364, lng: 31.3568 },
    unavailableDates: [],
  },
  {
    id: 'pitch-18',
    name: 'ملعب الدلتا ستارز',
    district: 'المنصورة',
    address: 'شارع قناة السويس، المنصورة',
    distanceKm: 3.4,
    rating: 4.6,
    reviewsCount: 63,
    turfType: 'artificial',
    pitchSize: '7v7',
    pricePerHour: 350,
    imageUrl:
      'https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&w=800&q=80',
    coordinates: { lat: 31.0419, lng: 31.3914 },
    unavailableDates: [],
  },
];

export function filterAndSortMockPitches(filters = {}) {
  const {
    q = '',
    district = '',
    minPrice,
    maxPrice,
    turfType = '',
    pitchSize = '',
    date = '',
    sort = '',
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
  } = filters;

  const normalizedQuery = String(q).trim().toLowerCase();
  const parsedMin =
    minPrice !== undefined && minPrice !== '' && Number.isFinite(Number(minPrice))
      ? Number(minPrice)
      : null;
  const parsedMax =
    maxPrice !== undefined && maxPrice !== '' && Number.isFinite(Number(maxPrice))
      ? Number(maxPrice)
      : null;

  const isPriceRangeValid =
    parsedMin === null || parsedMax === null || parsedMin <= parsedMax;

  const filtered = MOCK_PITCHES.filter((pitch) => {
    if (normalizedQuery) {
      const nameMatch = pitch?.name?.toLowerCase().includes(normalizedQuery);
      const districtMatch = pitch?.district?.toLowerCase().includes(normalizedQuery);
      const addressMatch = pitch?.address?.toLowerCase().includes(normalizedQuery);
      if (!nameMatch && !districtMatch && !addressMatch) {
        return false;
      }
    }

    if (district && pitch?.district !== district) {
      return false;
    }

    if (isPriceRangeValid) {
      if (parsedMin !== null && (pitch?.pricePerHour ?? 0) < parsedMin) {
        return false;
      }
      if (parsedMax !== null && (pitch?.pricePerHour ?? 0) > parsedMax) {
        return false;
      }
    }

    if (turfType && pitch?.turfType !== turfType) {
      return false;
    }

    if (pitchSize && pitch?.pitchSize !== pitchSize) {
      return false;
    }

    if (date && pitch?.unavailableDates?.includes(date)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'price_asc':
        return (a?.pricePerHour ?? 0) - (b?.pricePerHour ?? 0);
      case 'rating_desc':
        return (b?.rating ?? 0) - (a?.rating ?? 0);
      case 'distance_asc':
        return (
          (a?.distanceKm ?? Number.MAX_SAFE_INTEGER) -
          (b?.distanceKm ?? Number.MAX_SAFE_INTEGER)
        );
      default:
        return 0;
    }
  });

  const safePageSize = Math.max(1, Number(pageSize) || DEFAULT_PAGE_SIZE);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const startIndex = (safePage - 1) * safePageSize;

  return {
    items: sorted.slice(startIndex, startIndex + safePageSize),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}
