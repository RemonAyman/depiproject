export const DISTRICTS = [
  'مدينة نصر',
  'المعادي',
  'التجمع الخامس',
  'المهندسين',
  'الشيخ زايد',
  'المنصورة',
];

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
