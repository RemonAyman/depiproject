import {
  ArrowLeft,
  BellRing,
  Clock,
  Sparkles,
  Plus,
  MapPin,
} from 'lucide-react';
import KpiCards from './KpiCards';
import { formatEGP, formatHourRange } from '../utils/formatters';
import { TODAY, ALL_HOURS } from '../data/mockData';

export default function OverviewTab({
  pitches,
  bookings,
  waitlist,
  pricingRules,
  selectedPitchId,
  conflictBlocksCount,
  onNavigateTab,
  onSelectBooking,
  onOpenNewBooking,
}) {
  // If no pitches added yet, guide the user to add their first pitch
  if (pitches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-xs dark:border-slate-700 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
          <MapPin className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
          أهلاً بك في لوحة تحكم صاحب الملعب
        </h3>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400 sm:text-sm">
          ابدأ بإضافة ملعبك الأول (الاسم والمقاس وسعر الساعة)، وبعدها هتقدر تضيف
          الحجوزات وتتابع الجدول والإيرادات والتسعير الديناميكي بنفسك.
        </p>
        <button
          onClick={() => onNavigateTab('pitches')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          <span>أضف ملعبك الأول</span>
        </button>
      </div>
    );
  }

  const filteredPitches =
    selectedPitchId === 'all'
      ? pitches
      : pitches.filter((p) => p.id === selectedPitchId);

  const activeTodayBookings = bookings.filter(
    (b) =>
      b.date === TODAY &&
      b.status !== 'cancelled' &&
      (selectedPitchId === 'all' || b.pitchId === selectedPitchId)
  );

  const todayRevenue = activeTodayBookings.reduce(
    (sum, b) => sum + b.totalPrice,
    0
  );
  const collectedToday = activeTodayBookings.reduce(
    (sum, b) => sum + b.depositPaid,
    0
  );
  const totalSlotsCapacity = filteredPitches.length * ALL_HOURS.length;
  const occupancyRate =
    totalSlotsCapacity > 0
      ? Math.round((activeTodayBookings.length / totalSlotsCapacity) * 100)
      : 0;

  const pendingBookings = activeTodayBookings.filter(
    (b) => b.status === 'pending_deposit'
  );

  const readyToFillWaitlist = waitlist.filter((w) => {
    if (w.status !== 'waiting') return false;
    const isOccupied = bookings.some(
      (b) =>
        b.pitchId === w.pitchId &&
        b.date === w.date &&
        b.hour === w.preferredHour &&
        b.status !== 'cancelled'
    );
    return !isOccupied;
  });

  const sortedUpcoming = [...activeTodayBookings].sort((a, b) => a.hour - b.hour);

  return (
    <div className="space-y-6">
      <KpiCards
        todayRevenue={todayRevenue}
        collectedToday={collectedToday}
        occupancyRate={occupancyRate}
        todayCount={activeTodayBookings.length}
        pendingCount={pendingBookings.length}
        conflictBlocksCount={conflictBlocksCount}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Today's Agenda */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                حجوزات اليوم
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('schedule')}
              className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
            >
              <span>الجدول الكامل</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          {sortedUpcoming.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-700">
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                لا توجد حجوزات مسجلة لليوم حتى الآن
              </p>
              <button
                onClick={() => onOpenNewBooking()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة حجز</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedUpcoming.map((b) => {
                const pitch = pitches.find((p) => p.id === b.pitchId);
                const remaining = b.totalPrice - b.depositPaid;
                return (
                  <div
                    key={b.id}
                    onClick={() => onSelectBooking(b)}
                    className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-slate-100 px-3 py-2 text-center dark:bg-slate-800">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                          {formatHourRange(b.hour)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {b.customerName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {pitch?.name} • {b.source}
                        </p>
                      </div>
                    </div>

                    <div className="text-left">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {formatEGP(b.totalPrice)}
                      </p>
                      <p
                        className={`text-[11px] font-bold ${
                          remaining > 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {remaining > 0
                          ? `متبقي ${formatEGP(remaining)}`
                          : 'مدفوع بالكامل'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Status Cards */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-amber-500" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                قائمة الانتظار والعربون
              </h3>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {readyToFillWaitlist.length > 0
                ? `يوجد ${readyToFillWaitlist.length} لاعب جاهز لتسكينه في ميعاد متاح الآن!`
                : `يوجد ${
                    waitlist.filter((w) => w.status === 'waiting').length
                  } مسجلين في قائمة الانتظار.`}
            </p>
            <button
              onClick={() => onNavigateTab('waitlist')}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              إدارة العربون والانتظار
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-violet-500" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                التسعير الديناميكي
              </h3>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {pricingRules.deadHours.enabled
                ? `خصم الساعات الميتة (${pricingRules.deadHours.discountPercent}%) مفعّل من 9 ص لـ 3 ع.`
                : 'خصم الساعات الميتة غير مفعّل حالياً.'}
            </p>
            <button
              onClick={() => onNavigateTab('pricing')}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-violet-600 hover:underline dark:text-violet-400"
            >
              ضبط قواعد التسعير
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Pitch Occupancy Summary */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              إشغال الملاعب اليوم
            </h3>
            <div className="mt-3 space-y-3">
              {filteredPitches.map((p) => {
                const count = bookings.filter(
                  (b) =>
                    b.pitchId === p.id &&
                    b.date === TODAY &&
                    b.status !== 'cancelled'
                ).length;
                const pct = Math.round((count / ALL_HOURS.length) * 100);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800 dark:text-slate-100">
                        {p.name}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
