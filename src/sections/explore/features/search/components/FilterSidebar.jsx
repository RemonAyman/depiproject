import { useEffect } from 'react';
import {
  Filter,
  RotateCcw,
  X,
  AlertCircle,
  Calendar,
  MapPin,
} from 'lucide-react';
import {
  DISTRICTS,
  TURF_OPTIONS,
  PITCH_SIZE_OPTIONS,
} from '../constants/searchOptions';

function FilterFormContent({
  idPrefix,
  filters,
  todayStr,
  priceError,
  dateError,
  hasActiveFilters,
  onGovernorateChange,
  onDistrictChange,
  onMinPriceChange,
  onMaxPriceChange,
  onTurfTypeChange,
  onPitchSizeChange,
  onDateChange,
  onReset,
  governorates = [],
  districts = [],
}) {
  const districtOptions = districts.length ? districts : DISTRICTS;
  const districtId = `${idPrefix}filter-district`;
  const minPriceId = `${idPrefix}filter-min-price`;
  const maxPriceId = `${idPrefix}filter-max-price`;
  const dateId = `${idPrefix}filter-date`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1f3d2b] pb-3">
        <div className="flex items-center gap-2 text-[#f1f7f3] font-bold">
          <Filter className="w-4 h-4 text-[#2fb867]" />
          <h2>تصفية النتائج</h2>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 disabled:text-[#93b09e]/40 disabled:cursor-not-allowed transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة ضبط الفلاتر</span>
        </button>
      </div>

      {/* Governorate */}
      {governorates.length > 0 ? (
        <div>
          <label
            htmlFor={`${idPrefix}filter-governorate`}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#f1f7f3] mb-2"
          >
            <MapPin className="w-4 h-4 text-[#2fb867]" />
            <span>المحافظة</span>
          </label>
          <select
            id={`${idPrefix}filter-governorate`}
            value={filters?.governorate ?? ''}
            onChange={(e) => onGovernorateChange(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#13271c] border border-[#22422f] rounded-[10px] text-sm text-[#f1f7f3] focus:outline-none focus:border-[#2fb867] focus:ring-2 focus:ring-[#2fb867]/25 transition"
          >
            <option value="" className="bg-[#0e1e15] text-[#f1f7f3]">
              كل المحافظات
            </option>
            {governorates.map((item) => (
              <option
                key={item}
                value={item}
                className="bg-[#0e1e15] text-[#f1f7f3]"
              >
                {item}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* District */}
      <div>
        <label
          htmlFor={districtId}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#f1f7f3] mb-2"
        >
          <MapPin className="w-4 h-4 text-[#2fb867]" />
          <span>المنطقة</span>
        </label>
        <select
          id={districtId}
          value={filters?.district ?? ''}
          onChange={(e) => onDistrictChange(e.target.value)}
          className="w-full px-3 py-2.5 bg-[#13271c] border border-[#22422f] rounded-[10px] text-sm text-[#f1f7f3] focus:outline-none focus:border-[#2fb867] focus:ring-2 focus:ring-[#2fb867]/25 transition"
        >
          <option value="" className="bg-[#0e1e15] text-[#f1f7f3]">
            كل المناطق
          </option>
          {districtOptions.map((item) => (
            <option
              key={item}
              value={item}
              className="bg-[#0e1e15] text-[#f1f7f3]"
            >
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <span className="block text-sm font-semibold text-[#f1f7f3] mb-2">
          السعر للساعة (ج.م)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor={minPriceId}
              className="block text-xs text-[#93b09e] mb-1"
            >
              السعر من
            </label>
            <input
              id={minPriceId}
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="مثال: 200"
              value={filters?.minPrice ?? ''}
              onChange={(e) => onMinPriceChange(e.target.value)}
              aria-invalid={Boolean(priceError)}
              className={`w-full px-3 py-2 bg-[#13271c] border rounded-[10px] text-sm text-[#f1f7f3] placeholder:text-[#93b09e]/60 focus:outline-none focus:ring-2 transition ${
                priceError
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/25'
                  : 'border-[#22422f] focus:border-[#2fb867] focus:ring-[#2fb867]/25'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor={maxPriceId}
              className="block text-xs text-[#93b09e] mb-1"
            >
              السعر إلى
            </label>
            <input
              id={maxPriceId}
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="مثال: 600"
              value={filters?.maxPrice ?? ''}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              aria-invalid={Boolean(priceError)}
              className={`w-full px-3 py-2 bg-[#13271c] border rounded-[10px] text-sm text-[#f1f7f3] placeholder:text-[#93b09e]/60 focus:outline-none focus:ring-2 transition ${
                priceError
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/25'
                  : 'border-[#22422f] focus:border-[#2fb867] focus:ring-[#2fb867]/25'
              }`}
            />
          </div>
        </div>

        {priceError ? (
          <p
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-[10px] px-2.5 py-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{priceError}</span>
          </p>
        ) : null}
      </div>

      {/* Turf Type */}
      <fieldset>
        <legend className="text-sm font-semibold text-[#f1f7f3] mb-2">
          نوع الأرضية
        </legend>
        <div className="grid grid-cols-1 gap-2">
          {TURF_OPTIONS.map((option) => {
            const isChecked = (filters?.turfType ?? '') === option.value;
            return (
              <label
                key={option.value || 'all-turf'}
                className={`flex items-center justify-between px-3 py-2 rounded-[10px] border text-sm cursor-pointer transition ${
                  isChecked
                    ? 'bg-[#142a1d] border-[#2fb867] text-[#8fe0b0] font-semibold'
                    : 'bg-[#13271c] border-[#22422f] text-[#93b09e] hover:text-[#f1f7f3] hover:border-[#2fb867]/60'
                }`}
              >
                <span>{option.label}</span>
                <input
                  type="radio"
                  name={`${idPrefix}turfType`}
                  value={option.value}
                  checked={isChecked}
                  onChange={() => onTurfTypeChange(option.value)}
                  className="accent-[#2fb867] w-4 h-4"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Pitch Size */}
      <fieldset>
        <legend className="text-sm font-semibold text-[#f1f7f3] mb-2">
          حجم الملعب
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {PITCH_SIZE_OPTIONS.map((option) => {
            const isChecked = (filters?.pitchSize ?? '') === option.value;
            return (
              <label
                key={option.value || 'all-size'}
                className={`flex items-center justify-between px-3 py-2 rounded-[10px] border text-xs sm:text-sm cursor-pointer transition ${
                  isChecked
                    ? 'bg-[#142a1d] border-[#2fb867] text-[#8fe0b0] font-semibold'
                    : 'bg-[#13271c] border-[#22422f] text-[#93b09e] hover:text-[#f1f7f3] hover:border-[#2fb867]/60'
                }`}
              >
                <span>{option.label}</span>
                <input
                  type="radio"
                  name={`${idPrefix}pitchSize`}
                  value={option.value}
                  checked={isChecked}
                  onChange={() => onPitchSizeChange(option.value)}
                  className="accent-[#2fb867] w-3.5 h-3.5"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Date Picker */}
      <div>
        <label
          htmlFor={dateId}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#f1f7f3] mb-2"
        >
          <Calendar className="w-4 h-4 text-[#2fb867]" />
          <span>تاريخ الحجز</span>
        </label>
        <input
          id={dateId}
          type="date"
          min={todayStr}
          value={filters?.date ?? ''}
          onChange={(e) => onDateChange(e.target.value)}
          aria-invalid={Boolean(dateError)}
          className={`w-full px-3 py-2.5 bg-[#13271c] border rounded-[10px] text-sm text-[#f1f7f3] focus:outline-none focus:ring-2 transition ${
            dateError
              ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/25'
              : 'border-[#22422f] focus:border-[#2fb867] focus:ring-[#2fb867]/25'
          }`}
        />
        {dateError ? (
          <p
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-[10px] px-2.5 py-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{dateError}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function FilterSidebar({
  filters,
  todayStr,
  priceError,
  dateError,
  hasActiveFilters,
  isMobileOpen,
  onCloseMobile,
  onGovernorateChange,
  onDistrictChange,
  onMinPriceChange,
  onMaxPriceChange,
  onTurfTypeChange,
  onPitchSizeChange,
  onDateChange,
  onReset,
  governorates = [],
  districts = [],
}) {
  useEffect(() => {
    if (!isMobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        aria-label="لوحة الفلاتر"
        className="hidden lg:block w-80 shrink-0"
      >
        <div className="sticky top-24 bg-[#0e1e15] rounded-2xl border border-[#1f3d2b] hover:border-[#2fb867]/40 p-5 shadow-[var(--shadow)] transition">
          <FilterFormContent
            idPrefix="desktop-"
            filters={filters}
            todayStr={todayStr}
            priceError={priceError}
            dateError={dateError}
            hasActiveFilters={hasActiveFilters}
            governorates={governorates}
            districts={districts}
            onGovernorateChange={onGovernorateChange}
            onDistrictChange={onDistrictChange}
            onMinPriceChange={onMinPriceChange}
            onMaxPriceChange={onMaxPriceChange}
            onTurfTypeChange={onTurfTypeChange}
            onPitchSizeChange={onPitchSizeChange}
            onDateChange={onDateChange}
            onReset={onReset}
          />
        </div>
      </aside>

      {/* Mobile Drawer (mounted only when open) */}
      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="فلاتر البحث"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 start-0 w-full max-w-sm bg-[#0e1e15] border-e border-[#1f3d2b] shadow-[var(--shadow-lg)] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#1f3d2b]">
              <span className="font-bold text-[#f1f7f3]">فلاتر البحث</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="إغلاق الفلاتر"
                className="p-1.5 rounded-[10px] text-[#93b09e] hover:text-[#f1f7f3] hover:bg-[#142a1d] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <FilterFormContent
                idPrefix="mobile-"
                filters={filters}
                todayStr={todayStr}
                priceError={priceError}
                dateError={dateError}
                hasActiveFilters={hasActiveFilters}
                governorates={governorates}
            districts={districts}
            onGovernorateChange={onGovernorateChange}
            onDistrictChange={onDistrictChange}
                onMinPriceChange={onMinPriceChange}
                onMaxPriceChange={onMaxPriceChange}
                onTurfTypeChange={onTurfTypeChange}
                onPitchSizeChange={onPitchSizeChange}
                onDateChange={onDateChange}
                onReset={onReset}
              />
            </div>

            <div className="p-4 border-t border-[#1f3d2b] bg-[#142a1d]">
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-full py-2.5 px-4 bg-[#2fb867] hover:bg-[#38cc75] text-[#06120a] font-bold rounded-[10px] transition shadow-[var(--shadow)]"
              >
                عرض النتائج
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
