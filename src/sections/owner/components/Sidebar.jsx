import {
  LayoutDashboard,
  CalendarClock,
  MapPin,
  Hourglass,
  Zap,
  BarChart3,
  ShieldCheck,
  X,
  Trash2,
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  badges,
  onClearAllData,
}) {
  const navItems = [
    {
      id: 'overview',
      label: 'نظرة عامة',
      icon: LayoutDashboard,
    },
    {
      id: 'schedule',
      label: 'جدول المواعيد',
      icon: CalendarClock,
      badge: badges.todayBookings,
      badgeColor:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    },
    {
      id: 'pitches',
      label: 'ملاعبي',
      icon: MapPin,
      badge: badges.pitchesCount,
      badgeColor:
        'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
    },
    {
      id: 'waitlist',
      label: 'العربون والانتظار',
      icon: Hourglass,
      badge: badges.waitlistCount,
      badgeColor:
        'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    },
    {
      id: 'pricing',
      label: 'التسعير الديناميكي',
      icon: Zap,
    },
    {
      id: 'analytics',
      label: 'الإيرادات والتقارير',
      icon: BarChart3,
    },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-slate-200 bg-white text-slate-800 shadow-xl transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 lg:static lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-lg text-white shadow-md shadow-emerald-600/20">
              ⚽
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
                ملعبك <span className="text-emerald-600 dark:text-emerald-400">Pro</span>
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                لوحة تحكم صاحب الملعب
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white lg:hidden"
            aria-label="إغلاق القائمة"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Double-booking protection indicator */}
        <div className="mx-4 mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 dark:border-emerald-500/25 dark:bg-emerald-500/10">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>منع الحجز المزدوج مفعّل</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 dark:text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            onClick={onClearAllData}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>إعادة ضبط إعدادات التسعير وقائمة الانتظار</span>
          </button>
        </div>
      </aside>
    </>
  );
}
