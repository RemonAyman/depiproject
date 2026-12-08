import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorState({ onRetry }) {
  return (
    <div
      role="alert"
      data-testid="search-error-state"
      className="bg-[#0e1e15] rounded-2xl border border-rose-500/40 p-10 text-center flex flex-col items-center justify-center gap-3 shadow-[var(--shadow)]"
    >
      <div className="w-14 h-14 rounded-full bg-[#142a1d] border border-rose-500/40 flex items-center justify-center text-rose-400">
        <AlertTriangle className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-[#f1f7f3]">
        حدث خطأ أثناء تحميل الملاعب
      </h3>
      <p className="text-sm text-[#93b09e] max-w-md">
        تعذّر جلب قائمة الملاعب في الوقت الحالي. يرجى التحقق من الاتصال بالإنترنت
        والمحاولة مرة أخرى.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition shadow-[var(--shadow)]"
      >
        <RefreshCw className="w-4 h-4" />
        <span>إعادة المحاولة</span>
      </button>
    </div>
  );
}
