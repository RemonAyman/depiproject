import { SearchX, RotateCcw } from 'lucide-react';

export function EmptyState({ onReset }) {
  return (
    <div
      data-testid="search-empty-state"
      className="bg-[#0e1e15] rounded-2xl border border-[#1f3d2b] p-10 text-center flex flex-col items-center justify-center gap-3 shadow-[var(--shadow)]"
    >
      <div className="w-14 h-14 rounded-full bg-[#142a1d] border border-[#22422f] flex items-center justify-center text-[#8fe0b0]">
        <SearchX className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-[#f1f7f3]">
        لا توجد ملاعب مطابقة
      </h3>
      <p className="text-sm text-[#93b09e] max-w-md">
        لم نتمكن من العثور على ملاعب تطابق خيارات البحث الحالية. جرّب تعديل
        نطاق السعر أو تغيير المنطقة أو مسح الفلاتر.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#2fb867] hover:bg-[#38cc75] text-[#06120a] text-sm font-bold transition shadow-[var(--shadow)]"
      >
        <RotateCcw className="w-4 h-4" />
        <span>مسح الفلاتر</span>
      </button>
    </div>
  );
}
