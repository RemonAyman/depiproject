import { governorates as DEPI_GOVERNORATES } from '../../../../depi/data/governorates.js';

export const DISTRICTS = [
  'مدينة نصر',
  'المعادي',
  'التجمع الخامس',
  'المهندسين',
  'الشيخ زايد',
  'سموحة',
  'المنصورة',
];

export const GOVERNORATES = Object.keys(DEPI_GOVERNORATES);

export const GOVERNORATE_DISTRICTS = Object.entries(DEPI_GOVERNORATES).reduce(
  (acc, [gov, list]) => {
    // Ensure governorates whose pitches use the city name as district (e.g. المنصورة) remain selectable
    acc[gov] = gov === 'المنصورة' && !list.includes('المنصورة') ? ['المنصورة', ...list] : list;
    return acc;
  },
  {}
);

export function getDistrictsForGovernorate(governorate) {
  if (governorate && GOVERNORATE_DISTRICTS[governorate]) {
    return GOVERNORATE_DISTRICTS[governorate];
  }

  const unique = new Set(DISTRICTS);
  Object.values(GOVERNORATE_DISTRICTS).forEach((list) => {
    list.forEach((d) => unique.add(d));
  });
  return Array.from(unique);
}

export const TURF_OPTIONS = [
  { value: '', label: 'الكل' },
  { value: 'artificial', label: 'نجيل صناعي' },
  { value: 'natural', label: 'نجيل طبيعي' },
];

export const PITCH_SIZE_OPTIONS = [
  { value: '', label: 'الكل' },
  { value: '5v5', label: 'خماسي (5×5)' },
  { value: '7v7', label: 'سباعي (7×7)' },
  { value: '11v11', label: 'قانوني (11×11)' },
];

export const SORT_OPTIONS = [
  { value: '', label: 'الترتيب الافتراضي' },
  { value: 'price_asc', label: 'الأرخص سعراً' },
  { value: 'rating_desc', label: 'الأعلى تقييماً' },
  { value: 'distance_asc', label: 'الأقرب مسافة' },
];

export const TURF_LABELS = {
  artificial: 'نجيل صناعي',
  natural: 'نجيل طبيعي',
};

export const SIZE_LABELS = {
  '5v5': 'خماسي',
  '7v7': 'سباعي',
  '11v11': 'قانوني',
};

export const DEFAULT_PAGE_SIZE = 6;

export const DEFAULT_MAP_CENTER = [30.0444, 31.2357];
