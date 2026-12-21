import { Download, CreditCard, Clock, Wallet, BarChart3 } from 'lucide-react';
import {
  formatEGP,
  formatHour,
  formatArabicDate,
  downloadCSV,
} from '../utils/formatters';

export default function AnalyticsTab({ bookings, pitches, selectedPitchId }) {
  const activeBookings = bookings.filter(
    (b) =>
      b.status !== 'cancelled' &&
      (selectedPitchId === 'all' || b.pitchId === selectedPitchId)
  );

  const totalRevenue = activeBookings.reduce((s, b) => s + b.totalPrice, 0);
  const totalCollected = activeBookings.reduce((s, b) => s + b.depositPaid, 0);
  const remainingCash = Math.max(0, totalRevenue - totalCollected);

  // Payment method distribution computed from user's bookings
  const paymentBreakdown = activeBookings.reduce((acc, b) => {
    const key = b.paymentMethod || 'أخرى';
    acc[key] = (acc[key] || 0) + b.depositPaid;
    return acc;
  }, {});
  const paymentEntries = Object.entries(paymentBreakdown).sort(
    (a, b) => b[1] - a[1]
  );

  // Demand by time of day computed directly from user's bookings
  const periods = [
    { label: 'صباحاً (8 ص - 12 ظ)', min: 8, max: 11 },
    { label: 'الظهر (12 ظ - 4 ع)', min: 12, max: 15 },
    { label: 'العصر (4 ع - 7 م)', min: 16, max: 18 },
    { label: 'الذروة (7 م - 11 م)', min: 19, max: 22 },
    { label: 'متأخر (11 م - 2 ص)', min: 23, max: 25 },
  ].map((p) => {
    const count = activeBookings.filter(
      (b) => b.hour >= p.min && b.hour <= p.max
    ).length;
    const rev = activeBookings
      .filter((b) => b.hour >= p.min && b.hour <= p.max)
      .reduce((s, b) => s + b.totalPrice, 0);
    return { ...p, count, rev };
  });

  const maxPeriodCount = Math.max(1, ...periods.map((p) => p.count));

  const handleExportCSV = () => {
    const headers = [
      'رقم الحجز',
      'الملعب',
      'التاريخ',
      'الساعة',
      'اسم العميل',
      'الموبايل',
      'المصدر',
      'طريقة الدفع',
      'إجمالي السعر',
      'المدفوع',
      'المتبقي',
      'الحالة',
    ];
    const rows = activeBookings.map((b) => {
      const pitch = pitches.find((p) => p.id === b.pitchId);
      return [
        b.id,
        pitch?.name || '',
        b.date,
        formatHour(b.hour),
        b.customerName,
        b.customerPhone,
        b.source,
        b.paymentMethod,
        b.totalPrice,
        b.depositPaid,
        b.totalPrice - b.depositPaid,
        b.status,
      ];
    });
    downloadCSV('تقرير_إيرادات_الملاعب.csv', headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            الإيرادات والتقارير
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            كل الأرقام محسوبة مباشرة من الحجوزات التي أضفتها
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          disabled={activeBookings.length === 0}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-600 dark:hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          <span>تصدير CSV / Excel</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              إجمالي الإيرادات
            </span>
            <Wallet className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatEGP(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            من {activeBookings.length} حجز نشط
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
              المحصّل (عربون + أونلاين)
            </span>
            <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-900 dark:text-emerald-200">
            {formatEGP(totalCollected)}
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
            {totalRevenue ? Math.round((totalCollected / totalRevenue) * 100) : 0}%
            من الإجمالي
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-xs dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
              متبقي للتحصيل
            </span>
            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-900 dark:text-amber-200">
            {formatEGP(remainingCash)}
          </p>
          <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
            يُحصّل عند الحضور للملعب
          </p>
        </div>
      </div>

      {activeBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <BarChart3 className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300">
            لا توجد حجوزات بعد لعرض تقاريرها
          </p>
          <p className="mt-1 text-xs text-slate-400">
            أضف حجوزات من الجدول وستظهر الرسوم البيانية والتفاصيل تلقائياً
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Peak hours from real bookings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                أكثر الفترات طلباً (من حجوزاتك)
              </h4>
              <div className="mt-4 space-y-3">
                {periods.map((item) => {
                  const pct = Math.round((item.count / maxPeriodCount) * 100);
                  return (
                    <div key={item.label}>
                      <div className="mb-1 flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-700 dark:text-slate-200">
                          {item.label}
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {item.count} حجز ({formatEGP(item.rev)})
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${item.count === 0 ? 0 : pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                التحصيل حسب وسيلة الدفع
              </h4>
              <div className="mt-4 space-y-2.5">
                {paymentEntries.map(([method, amount]) => {
                  const share = totalCollected
                    ? Math.round((amount / totalCollected) * 100)
                    : 0;
                  return (
                    <div
                      key={method}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 text-xs font-bold dark:bg-slate-800"
                    >
                      <span className="text-slate-800 dark:text-slate-100">
                        {method}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 dark:text-slate-400">
                          {share}%
                        </span>
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {formatEGP(amount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                سجل الحجوزات ({activeBookings.length})
              </h4>
            </div>
            <table className="w-full min-w-[600px] text-right text-xs">
              <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-bold">رقم الحجز</th>
                  <th className="px-4 py-3 font-bold">العميل</th>
                  <th className="px-4 py-3 font-bold">الملعب والميعاد</th>
                  <th className="px-4 py-3 font-bold">الدفع</th>
                  <th className="px-4 py-3 font-bold">الإجمالي</th>
                  <th className="px-4 py-3 font-bold">المحصّل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeBookings.map((b) => {
                  const pitch = pitches.find((p) => p.id === b.pitchId);
                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-extrabold text-slate-700 dark:text-slate-200">
                        {b.bookingCode || b.id}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                        {b.customerName}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {pitch?.name} • {formatArabicDate(b.date)}{' '}
                        {formatHour(b.hour)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">
                        {b.paymentMethod}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-slate-900 dark:text-white">
                        {formatEGP(b.totalPrice)}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-emerald-700 dark:text-emerald-400">
                        {formatEGP(b.depositPaid)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
