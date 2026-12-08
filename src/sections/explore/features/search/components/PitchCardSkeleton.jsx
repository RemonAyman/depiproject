export function PitchCardSkeleton({ count = 6 }) {
  return (
    <div
      data-testid="search-loading-skeleton"
      role="status"
      aria-label="جاري تحميل الملاعب..."
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-[#0e1e15] rounded-2xl border border-[#1f3d2b] overflow-hidden shadow-[var(--shadow)] animate-pulse"
        >
          <div className="h-48 bg-[#142a1d]" />
          <div className="p-4 space-y-3">
            <div className="h-5 bg-[#142a1d] rounded-[10px] w-3/4" />
            <div className="h-3.5 bg-[#13271c] rounded-[10px] w-1/2" />
            <div className="flex items-center justify-between pt-1">
              <div className="h-6 bg-[#142a1d] rounded-[10px] w-24" />
              <div className="h-6 bg-[#142a1d] rounded-[10px] w-20" />
            </div>
            <div className="pt-3 border-t border-[#1f3d2b] grid grid-cols-2 gap-2.5">
              <div className="h-9 bg-[#13271c] rounded-[10px]" />
              <div className="h-9 bg-[#142a1d] rounded-[10px]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
