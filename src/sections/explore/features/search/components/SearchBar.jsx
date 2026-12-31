import {
  Search,
  X,
  SlidersHorizontal,
  List,
  Map as MapIcon,
  ArrowUpDown,
  ChevronDown,
} from 'lucide-react';
import { SORT_OPTIONS } from '../constants/searchOptions';

export function SearchBar({
  searchValue,
  onSearchChange,
  onSearchSubmit,
  sort,
  onSortChange,
  view,
  onViewChange,
  activeFiltersCount = 0,
  onOpenMobileFilters,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onSearchSubmit === 'function') {
      onSearchSubmit(searchValue);
    } else {
      onSearchChange(searchValue);
    }
  };

  const handleClear = () => {
    if (typeof onSearchSubmit === 'function') {
      onSearchSubmit('');
    } else {
      onSearchChange('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--surface)] rounded-2xl border border-[var(--border)] hover:border-[#2fb867]/40 p-3 sm:p-4 shadow-[var(--shadow)] transition"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search Input + Primary Search Button */}
        <div className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <label htmlFor="pitch-search-input" className="sr-only">
              ابحث باسم الملعب أو المنطقة
            </label>
            <Search
              className="w-5 h-5 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="pitch-search-input"
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث باسم الملعب أو المحافظة أو المنطقة (مثال: المعادي، مدينة نصر، المنصورة)..."
              className="w-full ps-11 pe-10 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-[10px] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#2fb867] focus:ring-2 focus:ring-[#2fb867]/25 transition"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={handleClear}
                aria-label="مسح نص البحث"
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-[var(--text-muted)] hover:text-[var(--text)] rounded-[10px] hover:bg-[var(--surface-2)] transition"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-[10px] bg-[#2fb867] hover:bg-[#38cc75] text-[#06120a] text-sm font-bold transition shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>بحث</span>
          </button>
        </div>

        {/* Controls Row: Mobile Filters, Sort, View Toggle */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mobile Filter Trigger */}
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[10px] border border-[var(--input-border)] bg-[var(--input-bg)] text-[var(--text)] text-sm font-medium hover:border-[#2fb867] transition"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#2fb867]" />
            <span>الفلاتر</span>
            {activeFiltersCount > 0 ? (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#2fb867] text-[#06120a] text-xs font-bold">
                {activeFiltersCount}
              </span>
            ) : null}
          </button>

          {/* Sort Select */}
          <div className="relative flex-1 sm:flex-initial">
            <label htmlFor="pitch-sort-select" className="sr-only">
              ترتيب النتائج
            </label>
            <ArrowUpDown
              className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="pitch-sort-select"
              aria-label="ترتيب النتائج"
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className="w-full sm:w-52 appearance-none text-start ps-10 pe-10 py-2.5 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-[10px] text-sm text-[var(--text)] font-medium focus:outline-none focus:border-[#2fb867] focus:ring-2 focus:ring-[#2fb867]/25 transition cursor-pointer"
            >
              {SORT_OPTIONS.map((option) => (
                <option
                  key={option.value || 'default'}
                  value={option.value}
                  className="bg-[var(--surface)] text-[var(--text)]"
                >
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 end-3 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* View Switcher */}
          <div
            role="group"
            aria-label="طريقة العرض"
            className="inline-flex items-center p-1 bg-[var(--input-bg)] rounded-[10px] border border-[var(--input-border)]"
          >
            <button
              type="button"
              onClick={() => onViewChange('list')}
              aria-pressed={view === 'list'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-sm font-bold transition ${
                view === 'list'
                  ? 'bg-[#2fb867] text-[#06120a] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <List className="w-4 h-4" />
              <span>قائمة</span>
            </button>
            <button
              type="button"
              onClick={() => onViewChange('map')}
              aria-pressed={view === 'map'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-sm font-bold transition ${
                view === 'map'
                  ? 'bg-[#2fb867] text-[#06120a] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>خريطة</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
