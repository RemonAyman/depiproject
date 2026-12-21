import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useSearchFilters } from '../hooks/useSearchFilters';
import { usePitchesQuery } from '../hooks/usePitchesQuery';
import { fetchPitchFilters } from '../api/pitchesApi';
import { SearchBar } from '../components/SearchBar';
import { FilterSidebar } from '../components/FilterSidebar';
import { PitchCard } from '../components/PitchCard';
import { PitchCardSkeleton } from '../components/PitchCardSkeleton';
import { PitchMap } from '../components/PitchMap';
import { Pagination } from '../components/Pagination';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

export function SearchPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const {
    filters,
    apiFilters,
    todayStr,
    priceError,
    dateError,
    activeFiltersCount,
    hasActiveFilters,
    setSearchInput,
    setGovernorate,
    setDistrict,
    setMinPrice,
    setMaxPrice,
    setTurfType,
    setPitchSize,
    setDate,
    setSort,
    setView,
    setPage,
    resetFilters,
  } = useSearchFilters();

  const { data, isLoading, isFetching, isError, refetch } = usePitchesQuery(
    apiFilters,
    filters.view
  );

  // خيارات الفلاتر (محافظات/مناطق) من الملاعب الحقيقية
  const { data: filterOptions } = useQuery({
    queryKey: ['pitch-filters'],
    queryFn: ({ signal }) => fetchPitchFilters({ signal }),
    staleTime: 5 * 60 * 1000,
  });

  const pitches = data?.items ?? [];
  const total = data?.total ?? 0;
  const currentPage = data?.page ?? filters.page;
  const totalPages = data?.totalPages ?? 1;

  return (
    <div dir="rtl" className="min-h-screen bg-[#07110b] text-[#f1f7f3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-[#0e1e15] rounded-2xl border border-[#1f3d2b] p-5 sm:p-6 shadow-[var(--shadow)]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f1f7f3]">
              الملاعب على الخريطة
            </h1>
            <p className="mt-1 text-sm text-[#93b09e]">
              قارن بين أفضل ملاعب كرة القدم القريبة منك واحجز بالساعة بسهولة
            </p>
          </div>

          {!isLoading && !isError ? (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-[#142a1d] text-[#8fe0b0] border border-[#22422f] text-sm font-medium self-start sm:self-auto">
              {isFetching ? (
                <Loader2
                  className="w-4 h-4 text-[#2fb867] animate-spin"
                  aria-label="جاري تحديث النتائج"
                />
              ) : null}
              <span>
                عدد الملاعب المتاحة:{' '}
                <strong className="text-[#f1f7f3] font-extrabold">{total}</strong>
              </span>
            </div>
          ) : null}
        </header>

        {/* Top Search & Controls Bar */}
        <SearchBar
          searchValue={filters.searchInput}
          onSearchChange={setSearchInput}
          sort={filters.sort}
          onSortChange={setSort}
          view={filters.view}
          onViewChange={setView}
          activeFiltersCount={activeFiltersCount}
          onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
        />

        {/* Main Content Area: Sidebar + Results */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <FilterSidebar
            filters={filters}
            todayStr={todayStr}
            priceError={priceError}
            dateError={dateError}
            hasActiveFilters={hasActiveFilters}
            isMobileOpen={isMobileFiltersOpen}
            onCloseMobile={() => setIsMobileFiltersOpen(false)}
            governorates={filterOptions?.governorates ?? []}
            districts={filterOptions?.districts ?? []}
            onGovernorateChange={setGovernorate}
            onDistrictChange={setDistrict}
            onMinPriceChange={setMinPrice}
            onMaxPriceChange={setMaxPrice}
            onTurfTypeChange={setTurfType}
            onPitchSizeChange={setPitchSize}
            onDateChange={setDate}
            onReset={resetFilters}
          />

          <main className="flex-1 w-full min-w-0">
            {isLoading ? (
              <PitchCardSkeleton count={6} />
            ) : isError ? (
              <ErrorState onRetry={() => refetch()} />
            ) : pitches.length === 0 ? (
              <EmptyState onReset={resetFilters} />
            ) : filters.view === 'map' ? (
              <PitchMap pitches={pitches} />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {pitches.map((pitch) => (
                    <PitchCard key={pitch.id} pitch={pitch} />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default SearchPage;
