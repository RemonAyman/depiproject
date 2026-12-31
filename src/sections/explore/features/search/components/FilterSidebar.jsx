import { useEffect } from 'react';
import {
  Filter,
  RotateCcw,
  X,
  AlertCircle,
  Calendar,
  MapPin,
  ChevronDown,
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
  districtsByGovernorate = {},
}) {
  const districtOptions = districts.length ? districts : DISTRICTS;
  // محافظة مختارة = مناطق المحافظة دي بس، و«كل المحافظات» = كل المناطق
  const selectedGovernorate = filters?.governorate ?? '';
  const governorateDistricts = districtsByGovernorate?.[selectedGovernorate];
  const availableDistricts = selectedGovernorate
    ? Array.isArray(governorateDistricts)
      ? governorateDistricts
      : []
    : districtOptions;
  const noDistrictsYet = Boolean(selectedGovernorate) && availableDistricts.length === 0;
  const districtId = `${idPrefix}filter-district`;
  const minPriceId = `${idPrefix}filter-min-price`;
  const maxPriceId = `${idPrefix}filter-max-price`;
  const dateId = `${idPrefix}filter-date`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-2 text-[var(--text)] font-bold">
          <Filter className="w-4 h-4 text-[#2fb867] shrink-0" />
          <h2 className="text-base font-bold whitespace-nowrap">تصفية النتائج</h2>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 disabled:text-[var(--text-muted)]/40 disabled:cursor-not-allowed transition whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          <span>إعادة ضبط الفلاتر</span>
        </button>
      </div>

      {/* Governorate */}
      {governorates.length > 0 ? (
        <div>
          <label
            htmlFor={`${idPrefix}filter-governorate`}
            className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)] mb-2"
          >
            <MapPin className="w-4 h-4 text-[#2fb867] shrink-0" />
            <span>المحافظة</span>
          </label>
          <div className="relative">
            <select
              id={`${idPrefix}filter-governorate`}
              value={filters?.governorate ?? ''}
              onChange={(e) => onGovernorateChange(e.target.value)}
              className="w-full appearance-none text-start ps-3.5 pe-10 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-[10px] text-sm text-[var(--text)] focus:outline-none focus:border-[#2fb867] focus:ring-2 focus:ring-[#2fb867]/25 transition cursor-pointer"
            >
              <option value="" className="bg-[var(--surface)] text-[var(--text)]">
                كل المحافظات
              </option>
              {governorates.map((item) => (
                <option
                  key={item}
                  value={item}
                  className="bg-[var(--surface)] text-[var(--text)]"
                >
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 end-3.5 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : null}

      {/* District */}
      <div>
        <label
          htmlFor={districtId}
          className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)] mb-2"
        >
          <MapPin className="w-4 h-4 text-[#2fb867] shrink-0" />
          <span>المنطقة</span>
        </label>
        <div className="relative">
          <select
            id={districtId}
            value={filters?.district ?? ''}
            onChange={(e) => onDistrictChange(e.target.value)}
            className="w-full appearance-none text-start ps-3.5 pe-10 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-[10px] text-sm text-[var(--text)] focus:outline-none focus:border-[#2fb867] focus:ring-2 focus:ring-[#2fb867]/25 transition cursor-pointer"
          >
            <option value="" className="bg-[var(--surface)] text-[var(--text)]">
              كل المناطق
            </option>
            {noDistrictsYet ? (
              <option value="" disabled className="bg-[var(--surface)] text-[var(--text)]">
                مفيش مناطق مسجلة في المحافظة دي لسه
              </option>
            ) : (
              availableDistricts.map((item) => (
                <option
                  key={item}
                  value={item}
                  className="bg-[var(--surface)] text-[var(--text)]"
                >
                  {item}
                </option>
              ))
            )}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 end-3.5 pointer-events-none"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Price Range */}
      <div>
        <span className="block text-sm font-semibold text-[var(--text)] mb-2">
          السعر للساعة (ج.م)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor={minPriceId}
              className="block text-xs text-[var(--text-muted)] mb-1"
            >
              السعر من
            </label>
            <input
              id={minPriceId}
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="200"
              value={filters?.minPrice ?? ''}
              onChange={(e) => onMinPriceChange(e.target.value)}
              aria-invalid={Boolean(priceError)}
              className={`w-full px-3 py-2 bg-[var(--input-bg)] border rounded-[10px] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 transition ${
                priceError
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/25'
                  : 'border-[var(--input-border)] focus:border-[#2fb867] focus:ring-[#2fb867]/25'
              }`}
            />
          </div>

          <div>
            <label
              htmlFor={maxPriceId}
              className="block text-xs text-[var(--text-muted)] mb-1"
            >
              السعر إلى
            </label>
            <input
              id={maxPriceId}
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="600"
              value={filters?.maxPrice ?? ''}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              aria-invalid={Boolean(priceError)}
              className={`w-full px-3 py-2 bg-[var(--input-bg)] border rounded-[10px] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]/60 focus:outline-none focus:ring-2 transition ${
                priceError
                  ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/25'
                  : 'border-[var(--input-border)] focus:border-[#2fb867] focus:ring-[#2fb867]/25'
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
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">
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
                    ? 'bg-[var(--chip-bg)] border-[#2fb867] text-[var(--chip-text)] font-semibold'
                    : 'bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[#2fb867]/60'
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
        <legend className="text-sm font-semibold text-[var(--text)] mb-2">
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
                    ? 'bg-[var(--chip-bg)] border-[#2fb867] text-[var(--chip-text)] font-semibold'
                    : 'bg-[var(--input-bg)] border-[var(--input-border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[#2fb867]/60'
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
          className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text)] mb-2"
        >
          <Calendar className="w-4 h-4 text-[#2fb867] shrink-0" />
          <span>تاريخ الحجز</span>
        </label>
        <input
          id={dateId}
          type="date"
          min={todayStr}
          value={filters?.date ?? ''}
          onChange={(e) => onDateChange(e.target.value)}
          aria-invalid={Boolean(dateError)}
          className={`w-full px-3 py-2.5 bg-[var(--input-bg)] border rounded-[10px] text-sm text-[var(--text)] focus:outline-none focus:ring-2 transition ${
            dateError
              ? 'border-rose-500 focus:border-rose-400 focus:ring-rose-500/25'
              : 'border-[var(--input-border)] focus:border-[#2fb867] focus:ring-[#2fb867]/25'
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
  districtsByGovernorate = {},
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
        <div className="sticky top-24 bg-[var(--surface)] rounded-2xl border border-[var(--border)] hover:border-[#2fb867]/40 p-5 shadow-[var(--shadow)] transition">
          <FilterFormContent
            idPrefix="desktop-"
            districtsByGovernorate={districtsByGovernorate}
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

          <div className="fixed inset-y-0 start-0 w-full max-w-sm bg-[var(--surface)] border-e border-[var(--border)] shadow-[var(--shadow-lg)] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <span className="font-bold text-[var(--text)]">فلاتر البحث</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="إغلاق الفلاتر"
                className="p-1.5 rounded-[10px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <FilterFormContent
                idPrefix="mobile-"
                districtsByGovernorate={districtsByGovernorate}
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

            <div className="p-4 border-t border-[var(--border)] bg-[var(--surface-2)]">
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
