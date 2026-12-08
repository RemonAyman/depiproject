import { Menu, Plus, MapPin, Sun, Moon } from 'lucide-react';

const TAB_TITLES = {
  overview: {
    title: 'نظرة عامة',
    subtitle: 'ملخص ملاعبك وحجوزات اليوم وإيراداتك',
  },
  schedule: {
    title: 'جدول المواعيد',
    subtitle: 'إدارة المواعيد ومنع الحجز المزدوج أوتوماتيكياً',
  },
  pitches: {
    title: 'ملاعبي',
    subtitle: 'أضف ملاعبك وعدل أسعارها الأساسية في أي وقت',
  },
  waitlist: {
    title: 'العربون وقائمة الانتظار',
    subtitle: 'سياسة العربون وملء أي ميعاد يتلغي من قائمة الانتظار',
  },
  pricing: {
    title: 'التسعير الديناميكي',
    subtitle: 'تخفيض المواعيد الميتة الصبح وضبط أسعار الذروة',
  },
  analytics: {
    title: 'الإيرادات والتقارير',
    subtitle: 'تقارير الدخل وساعات الذروة المحسوبة من حجوزاتك',
  },
};

export default function Header({
  activeTab,
  pitches,
  selectedPitchId,
  setSelectedPitchId,
  onOpenMenu,
  onOpenNewBooking,
  onOpenNewPitch,
  theme,
  onToggleTheme,
}) {
  const info = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenMenu}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
            aria-label="فتح القائمة"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-xl">
              {info.title}
            </h2>
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              {info.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Pitch Filter (shown only when pitches exist) */}
          {pitches.length > 0 && (
            <div className="relative flex items-center">
              <MapPin className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-400" />
              <select
                value={selectedPitchId}
                onChange={(e) => setSelectedPitchId(e.target.value)}
                className="max-w-[150px] rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-2.5 text-xs font-bold text-slate-700 outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:max-w-none sm:text-sm"
              >
                <option value="all">كل الملاعب ({pitches.length})</option>
                {pitches.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Theme Toggle (Dark / Light) */}
          <button
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 sm:px-3"
            aria-label="تبديل الوضع الليلي والعادي"
            title={theme === 'dark' ? 'التبديل للوضع العادي' : 'التبديل للوضع الليلي'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" />
                <span className="hidden sm:inline">عادي</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" />
                <span className="hidden sm:inline">داكن</span>
              </>
            )}
          </button>

          {/* Primary CTA: Add Booking or Add Pitch if none exist */}
          {pitches.length === 0 ? (
            <button
              onClick={onOpenNewPitch}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة ملعب</span>
            </button>
          ) : (
            <button
              onClick={() => onOpenNewBooking()}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة حجز</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
