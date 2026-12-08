import { ChevronRight, ChevronLeft } from 'lucide-react';

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('...');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < totalPages - 1) pages.push('...');
  pages.push(totalPages);

  return pages;
}

export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const pages = buildPageNumbers(currentPage, totalPages);

  const handleSelectPage = (targetPage) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === currentPage) {
      return;
    }
    onPageChange(targetPage);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className="mt-8 flex items-center justify-center gap-1.5"
    >
      <button
        type="button"
        onClick={() => handleSelectPage(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="الصفحة السابقة"
        className="inline-flex items-center gap-1 px-3 py-2 rounded-[10px] border border-[#1f3d2b] bg-[#0e1e15] text-sm font-medium text-[#f1f7f3] hover:bg-[#142a1d] hover:border-[#2fb867] disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <ChevronRight className="w-4 h-4" />
        <span>السابق</span>
      </button>

      <div className="flex items-center gap-1">
        {pages.map((item, idx) =>
          item === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-[#93b09e] select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => handleSelectPage(item)}
              aria-current={item === currentPage ? 'page' : undefined}
              className={`min-w-9 h-9 px-2.5 rounded-[10px] text-sm font-bold transition ${
                item === currentPage
                  ? 'bg-[#2fb867] text-[#06120a] shadow-[var(--shadow)]'
                  : 'bg-[#0e1e15] border border-[#1f3d2b] text-[#f1f7f3] hover:bg-[#142a1d] hover:border-[#2fb867]'
              }`}
            >
              {item}
            </button>
          )
        )}
      </div>

      <button
        type="button"
        onClick={() => handleSelectPage(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="الصفحة التالية"
        className="inline-flex items-center gap-1 px-3 py-2 rounded-[10px] border border-[#1f3d2b] bg-[#0e1e15] text-sm font-medium text-[#f1f7f3] hover:bg-[#142a1d] hover:border-[#2fb867] disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <span>التالي</span>
        <ChevronLeft className="w-4 h-4" />
      </button>
    </nav>
  );
}
