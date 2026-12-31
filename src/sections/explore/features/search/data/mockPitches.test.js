import { describe, it, expect } from 'vitest';
import { addDays, format } from 'date-fns';
import { filterAndSortMockPitches, MOCK_PITCHES } from './mockPitches';
import { GOVERNORATES, getDistrictsForGovernorate } from '../constants/searchOptions';

describe('محرك البحث والفلترة للملاعب (explore)', () => {
  it('يفلتر بالمحافظة والمنطقة بشكل صحيح', () => {
    const cairo = filterAndSortMockPitches({ governorate: 'القاهرة', pageSize: 100 });
    expect(cairo.total).toBeGreaterThan(0);
    expect(cairo.items.every((p) => p.governorate === 'القاهرة')).toBe(true);

    const maadi = filterAndSortMockPitches({
      governorate: 'القاهرة',
      district: 'المعادي',
      pageSize: 100,
    });
    expect(maadi.total).toBeGreaterThan(0);
    expect(maadi.items.every((p) => p.district === 'المعادي' && p.governorate === 'القاهرة')).toBe(
      true
    );

    const giza = filterAndSortMockPitches({ governorate: 'الجيزة', pageSize: 100 });
    expect(giza.total).toBeGreaterThan(0);
    expect(giza.items.every((p) => p.governorate === 'الجيزة')).toBe(true);
  });

  it('يدعم البحث النصي مع توحيد الحروف العربية (ا/أ/إ، ة/ه، ي/ى)', () => {
    const byPlainAlif = filterAndSortMockPitches({ q: 'الاهرام', pageSize: 100 });
    // Should match ملعب السابع أبطال? No, let's check النصر ارينا or مدينه نصر
    expect(byPlainAlif.total).toBe(0);

    const byDistrictNormalized = filterAndSortMockPitches({ q: 'مدينه نصر', pageSize: 100 });
    expect(byDistrictNormalized.total).toBeGreaterThan(0);
    expect(byDistrictNormalized.items.every((p) => p.district === 'مدينة نصر')).toBe(true);

    const byNameNormalized = filterAndSortMockPitches({ q: 'النصر ارينا', pageSize: 100 });
    expect(byNameNormalized.total).toBe(1);
    expect(byNameNormalized.items[0].id).toBe('pitch-1');

    const byGovernorate = filterAndSortMockPitches({ q: 'المنصوره', pageSize: 100 });
    expect(byGovernorate.total).toBeGreaterThan(0);
    expect(byGovernorate.items.every((p) => p.governorate === 'المنصورة')).toBe(true);
  });

  it('يفلتر بنطاق السعر ونوع الأرضية وحجم الملعب والتاريخ', () => {
    const filtered = filterAndSortMockPitches({
      minPrice: 300,
      maxPrice: 500,
      turfType: 'artificial',
      pitchSize: '7v7',
      pageSize: 100,
    });
    expect(filtered.total).toBeGreaterThan(0);
    expect(
      filtered.items.every(
        (p) =>
          p.pricePerHour >= 300 &&
          p.pricePerHour <= 500 &&
          p.turfType === 'artificial' &&
          p.pitchSize === '7v7'
      )
    ).toBe(true);

    const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');
    const onTomorrow = filterAndSortMockPitches({ date: tomorrowStr, pageSize: 100 });
    expect(onTomorrow.items.some((p) => p.id === 'pitch-2')).toBe(false);
    expect(onTomorrow.total).toBeLessThan(MOCK_PITCHES.length);
  });

  it('يرتب النتائج بالسعر والتقييم والمسافة ويعيد ترقيم الصفحات', () => {
    const byPrice = filterAndSortMockPitches({ sort: 'price_asc', pageSize: 100 });
    for (let i = 1; i < byPrice.items.length; i += 1) {
      expect(byPrice.items[i].pricePerHour).toBeGreaterThanOrEqual(
        byPrice.items[i - 1].pricePerHour
      );
    }

    const byRating = filterAndSortMockPitches({ sort: 'rating_desc', pageSize: 100 });
    for (let i = 1; i < byRating.items.length; i += 1) {
      expect(byRating.items[i].rating).toBeLessThanOrEqual(byRating.items[i - 1].rating);
    }

    const byDist = filterAndSortMockPitches({ sort: 'distance_asc', pageSize: 100 });
    for (let i = 1; i < byDist.items.length; i += 1) {
      expect(byDist.items[i].distanceKm).toBeGreaterThanOrEqual(
        byDist.items[i - 1].distanceKm
      );
    }

    const page2 = filterAndSortMockPitches({ page: 2, pageSize: 6 });
    expect(page2.page).toBe(2);
    expect(page2.items).toHaveLength(6);
    expect(page2.totalPages).toBe(Math.ceil(MOCK_PITCHES.length / 6));
  });

  it('يرجع قائمة المناطق المناسبة لكل محافظة', () => {
    expect(GOVERNORATES).toContain('القاهرة');
    expect(GOVERNORATES).toContain('الجيزة');
    expect(GOVERNORATES).toContain('الإسكندرية');

    const cairoDistricts = getDistrictsForGovernorate('القاهرة');
    expect(cairoDistricts).toContain('مدينة نصر');
    expect(cairoDistricts).toContain('المعادي');
    expect(cairoDistricts).not.toContain('الشيخ زايد');

    const allDistricts = getDistrictsForGovernorate('');
    expect(allDistricts).toContain('مدينة نصر');
    expect(allDistricts).toContain('الشيخ زايد');
    expect(allDistricts).toContain('سموحة');
  });
});
