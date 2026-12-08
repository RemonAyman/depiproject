import { useState } from 'react';
import {
  Calendar,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { ALL_HOURS, TODAY, TOMORROW, DAY_AFTER } from '../data/mockData';
import {
  formatEGP,
  formatHour,
  formatArabicDate,
} from '../utils/formatters';
import { calculateSlotPrice } from '../utils/bookingEngine';

export default function ScheduleTab({
  pitches,
  bookings,
  pricingRules,
  selectedPitchId,
  onSelectBooking,
  onOpenNewBooking,
  onGoToPitches,
}) {
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [statusFilter, setStatusFilter] = useState('all');
  const [mobilePitchId, setMobilePitchId] = useState(pitches[0]?.id || '');

  if (pitches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
        <MapPin className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
        <p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
          لا توجد ملاعب مضافة لعرض جدولها
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          أضف ملعبك أولاً لتظهر ساعاته المتاحة والمحجوزة هنا
        </p>
        <button
          onClick={onGoToPitches}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة ملعب</span>
        </button>
      </div>
    );
  }

  const visiblePitches =
    selectedPitchId === 'all'
      ? pitches
      : pitches.filter((p) => p.id === selectedPitchId);

  const activeMobilePitch =
    visiblePitches.find((p) => p.id === mobilePitchId) || visiblePitches[0];

  const dateOptions = [
    { iso: TODAY, label: `اليوم (${formatArabicDate(TODAY)})` },
    { iso: TOMORROW, label: 'غداً' },
    { iso: DAY_AFTER, label: formatArabicDate(DAY_AFTER) },
  ];

  const getBookingForSlot = (pitchId, hour) =>
    bookings.find(
      (b) =>
        b.pitchId === pitchId &&
        b.date === selectedDate &&
        b.hour === hour &&
        b.status !== 'cancelled'
    );

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        {/* Date switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
            <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            اليوم:
          </span>
          {dateOptions.map((d) => (
            <button
              key={d.iso}
              onClick={() => setSelectedDate(d.iso)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                selectedDate === d.iso
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'free', label: 'المتاح' },
            { id: 'booked', label: 'المحجوز' },
            { id: 'dead', label: 'الساعات الميتة' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === f.id
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/70 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> مؤكد
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> انتظار عربون
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-500" /> متاح (ساعات ميتة)
        </span>
        <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 sm:mr-auto">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>اضغط على أي ساعة فاضية للحجز المباشر</span>
        </span>
      </div>

      {/* MOBILE VIEW: Stacked cards per selected pitch */}
      <div className="space-y-3 md:hidden">
        {visiblePitches.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {visiblePitches.map((p) => (
              <button
                key={p.id}
                onClick={() => setMobilePitchId(p.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeMobilePitch?.id === p.id
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-2">
          {ALL_HOURS.map((hour) => {
            if (!activeMobilePitch) return null;
            const booking = getBookingForSlot(activeMobilePitch.id, hour);
            const price = calculateSlotPrice(
              activeMobilePitch.basePrice,
              hour,
              pricingRules
            );

            if (statusFilter === 'free' && booking) return null;
            if (statusFilter === 'booked' && !booking) return null;
            if (statusFilter === 'dead' && price.ruleType !== 'dead') return null;

            if (!booking) {
              const isDead = price.ruleType === 'dead';
              return (
                <button
                  key={hour}
                  onClick={() =>
                    onOpenNewBooking({
                      pitchId: activeMobilePitch.id,
                      date: selectedDate,
                      hour,
                    })
                  }
                  className={`flex w-full items-center justify-between rounded-xl border border-dashed p-3.5 text-right transition ${
                    isDead
                      ? 'border-violet-300 bg-violet-50/70 dark:border-violet-500/40 dark:bg-violet-500/10'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {formatHour(hour)}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        متاح للحجز
                      </p>
                      {price.badge && (
                        <p className="text-[10px] font-bold text-violet-600 dark:text-violet-400">
                          {price.badge}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      {formatEGP(price.finalPrice)}
                    </span>
                    <Plus className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              );
            }

            const isPending = booking.status === 'pending_deposit';
            return (
              <button
                key={hour}
                onClick={() => onSelectBooking(booking)}
                className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-right ${
                  isPending
                    ? 'border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10'
                    : 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-white/90 px-2.5 py-1 text-xs font-extrabold text-slate-900 dark:bg-slate-900 dark:text-white">
                    {formatHour(hour)}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {booking.customerName}
                    </p>
                    <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      {booking.source}
                    </p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {formatEGP(booking.totalPrice)}
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    مدفوع {formatEGP(booking.depositPaid)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP/TABLET VIEW: Multi-pitch Schedule Matrix */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 md:block">
        <table className="w-full min-w-[680px] border-collapse text-right">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
              <th className="w-28 px-4 py-3.5 text-xs font-extrabold text-slate-600 dark:text-slate-300">
                الساعة
              </th>
              {visiblePitches.map((pitch) => (
                <th
                  key={pitch.id}
                  className="border-r border-slate-200 px-4 py-3.5 text-xs font-extrabold text-slate-900 dark:border-slate-800 dark:text-white"
                >
                  <div>{pitch.name}</div>
                  <div className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {pitch.size} • الأساسي {formatEGP(pitch.basePrice)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {ALL_HOURS.map((hour) => {
              const rowSlots = visiblePitches.map((p) => ({
                pitch: p,
                booking: getBookingForSlot(p.id, hour),
                price: calculateSlotPrice(p.basePrice, hour, pricingRules),
              }));

              if (
                statusFilter === 'free' &&
                rowSlots.every((s) => Boolean(s.booking))
              ) {
                return null;
              }
              if (
                statusFilter === 'booked' &&
                rowSlots.every((s) => !s.booking)
              ) {
                return null;
              }
              if (
                statusFilter === 'dead' &&
                rowSlots.every((s) => s.price.ruleType !== 'dead')
              ) {
                return null;
              }

              return (
                <tr
                  key={hour}
                  className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                >
                  <td className="px-4 py-2.5 align-middle">
                    <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {formatHour(hour)}
                    </span>
                  </td>

                  {rowSlots.map(({ pitch, booking, price }) => {
                    if (!booking) {
                      const isDead = price.ruleType === 'dead';
                      return (
                        <td
                          key={pitch.id}
                          className="border-r border-slate-100 p-2 align-middle dark:border-slate-800"
                        >
                          <button
                            onClick={() =>
                              onOpenNewBooking({
                                pitchId: pitch.id,
                                date: selectedDate,
                                hour,
                              })
                            }
                            className={`group flex w-full items-center justify-between rounded-xl border border-dashed px-3 py-2.5 text-right transition ${
                              isDead
                                ? 'border-violet-200 bg-violet-50/50 hover:border-violet-400 hover:bg-violet-50 dark:border-violet-500/30 dark:bg-violet-500/10 dark:hover:bg-violet-500/20'
                                : 'border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-500 dark:hover:bg-emerald-500/10'
                            }`}
                          >
                            <div>
                              <span
                                className={`text-xs font-bold ${
                                  isDead
                                    ? 'text-violet-700 dark:text-violet-300'
                                    : 'text-slate-500 group-hover:text-emerald-700 dark:text-slate-400 dark:group-hover:text-emerald-300'
                                }`}
                              >
                                متاح للحجز
                              </span>
                              {price.badge && (
                                <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-violet-600 dark:text-violet-400">
                                  <Sparkles className="h-3 w-3" />
                                  {price.badge}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                                {formatEGP(price.finalPrice)}
                              </span>
                              <Plus className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
                            </div>
                          </button>
                        </td>
                      );
                    }

                    const isPending = booking.status === 'pending_deposit';
                    const cardTheme = isPending
                      ? 'border-amber-200 bg-amber-50 hover:bg-amber-100/80 dark:border-amber-500/30 dark:bg-amber-500/15 dark:hover:bg-amber-500/25'
                      : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100/80 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25';

                    return (
                      <td
                        key={pitch.id}
                        className="border-r border-slate-100 p-2 align-middle dark:border-slate-800"
                      >
                        <button
                          onClick={() => onSelectBooking(booking)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right transition ${cardTheme}`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {isPending ? (
                                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                              )}
                              <span className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                                {booking.customerName}
                              </span>
                            </div>
                            <p className="mt-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                              {booking.source}
                            </p>
                          </div>

                          <div className="shrink-0 text-left">
                            <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                              {formatEGP(booking.totalPrice)}
                            </p>
                            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                              مدفوع {formatEGP(booking.depositPaid)}
                            </p>
                          </div>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
