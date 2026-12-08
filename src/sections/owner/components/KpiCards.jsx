import { Wallet, Percent, CalendarCheck2, ShieldCheck } from 'lucide-react';
import { formatEGP } from '../utils/formatters';

export default function KpiCards({
  todayRevenue,
  collectedToday,
  occupancyRate,
  todayCount,
  pendingCount,
  conflictBlocksCount,
}) {
  const cards = [
    {
      label: 'إيرادات اليوم',
      value: formatEGP(todayRevenue),
      sub: `المحصّل فعلياً: ${formatEGP(collectedToday)}`,
      icon: Wallet,
      iconBg:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    },
    {
      label: 'نسبة الإشغال اليوم',
      value: `${occupancyRate}%`,
      sub: 'من ساعات التشغيل المتاحة',
      icon: Percent,
      iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400',
    },
    {
      label: 'حجوزات اليوم',
      value: `${todayCount} حجز`,
      sub:
        pendingCount > 0
          ? `${pendingCount} في انتظار العربون`
          : 'كل الحجوزات مؤكدة',
      icon: CalendarCheck2,
      iconBg:
        'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400',
    },
    {
      label: 'منع الحجز المزدوج',
      value: `${conflictBlocksCount} ممنوعة`,
      sub: 'محاولات تعارض تم صدّها تلقائياً',
      icon: ShieldCheck,
      iconBg:
        'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              {card.sub}
            </p>
          </div>
        );
      })}
    </div>
  );
}
