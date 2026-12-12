import { useEffect, useState } from 'react';
import {
  Calendar,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  Phone,
  Trash2,
  Radio,
} from 'lucide-react';
import { ALL_HOURS, TODAY, TOMORROW, DAY_AFTER, UPCOMING_DAYS } from '../data/mockData';
import {
  formatEGP,
  formatHour,
  formatArabicDate,
} from '../utils/formatters';
import { calculateSlotPrice } from '../utils/bookingEngine';
import { isPastSlotMoment } from '../../../lib/slotTime.js';

const PUBLISH_HOURS = [10, 12, 14, 16, 17, 18, 19, 20, 21, 22, 23];

export default function ScheduleTab({
  pitches,
  bookings,
  ownerSlots = [],
  pricingRules,
  selectedPitchId,
  onSelectBooking,
  onOpenNewBooking,
  onAddAvailableSlots,
  onDeleteAvailableSlot,
  onGoToPitches,
}) {
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [statusFilter, setStatusFilter] = useState('all');
  const [mobilePitchId, setMobilePitchId] = useState(pitches[0]?.id || '');
  const [now, setNow] = useState(() => new Date());

  // الساعة بتتحرك: أي موعد ساعته عدّت بيتقفل لوحده من غير ما الصفحة تتعمل ريفريش
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const hourIsPast = (hour) => isPastSlotMoment(selectedDate, hour, now);

  // Publish available slots panel state
  const [showPublishPanel, setShowPublishPanel] = useState(false);
  const [pubPitchId, setPubPitchId] = useState(
    selectedPitchId !== 'all' ? selectedPitchId : pitches[0]?.id || ''
  );
  const [pubDate, setPubDate] = useState(TODAY);
  const [pubFormat, setPubFormat] = useState('5v5');
  const [pubPrice, setPubPrice] = useState('');
  const [pubPhone, setPubPhone] = useState('');
  const [pubHours, setPubHours] = useState([18, 20, 22]);
  const [pubBusy, setPubBusy] = useState(false);
  const [pubError, setPubError] = useState('');

  useEffect(() => {
    const target =
      pitches.find((p) => p.id === (selectedPitchId !== 'all' ? selectedPitchId : pubPitchId)) ||
      pitches[0];
    if (target) {
      setPubPitchId(target.id);
      setPubPhone(target.ownerPhone || '');
      setPubPrice(String(target.basePrice || 350));
      setPubFormat(target.pitchSize || '5v5');
    }
  }, [pitches, selectedPitchId]);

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

  const shortDate = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'long',
    });

  // شريط الأيام: 7 أيام من النهاردة، ومفيش أي يوم فات
  const dateOptions = UPCOMING_DAYS.map((iso, index) => ({
    iso,
    label:
      index === 0
        ? `اليوم (${shortDate(iso)})`
        : index === 1
          ? `غداً (${shortDate(iso)})`
          : formatArabicDate(iso),
  }));

  const getBookingForSlot = (pitchId, hour) =>
    bookings.find(
      (b) =>
        String(b.pitchId) === String(pitchId) &&
        b.date === selectedDate &&
        Number(b.hour) === Number(hour) &&
        b.status !== 'cancelled'
    );

  const getPublishedSlot = (pitchId, hour) =>
    ownerSlots.find(
      (s) =>
        String(s.pitchId) === String(pitchId) &&
        s.dateStr === selectedDate &&
        Number(s.startHour) === Number(hour)
    );

  const togglePubHour = (h) => {
    // المواعيد اللي عدّت مش بتتنشر للاعبين
    if (isPastSlotMoment(pubDate, h, now)) return;
    setPubHours((prev) =>
      prev.includes(h) ? prev.filter((item) => item !== h) : [...prev, h].sort((a, b) => a - b)
    );
  };

  const handlePublishPitchChange = (nextId) => {
    setPubPitchId(nextId);
    const p = pitches.find((item) => item.id === nextId);
    if (p) {
      setPubPhone(p.ownerPhone || '');
      setPubPrice(String(p.basePrice || 350));
      if (p.pitchSize) setPubFormat(p.pitchSize);
    }
  };

  const handlePublishSubmit = async (e) => {
    e.preventDefault();
    setPubError('');
    if (!pubPitchId || !pubDate || pubHours.length === 0) {
      setPubError('اختر الملعب والتاريخ وساعة واحدة على الأقل.');
      return;
    }
    if (!pubPhone.trim()) {
      setPubError('رقم الهاتف الخاص باستلام التحويلات مطلوب لكل ميعاد.');
      return;
    }
    const liveHours = pubHours.filter((h) => !isPastSlotMoment(pubDate, h, new Date()));
    if (liveHours.length === 0) {
      setPubError('الساعات دي عدّت خلاص، اختار ساعة جاية.');
      return;
    }
    setPubBusy(true);
    try {
      const ok = await onAddAvailableSlots({
        pitchId: pubPitchId,
        dateStr: pubDate,
        hours: liveHours,
        format: pubFormat,
        price: Number(pubPrice) || undefined,
        ownerPhone: pubPhone.trim(),
      });
      if (ok !== false) {
        setSelectedDate(pubDate);
        setShowPublishPanel(false);
      }
    } finally {
      setPubBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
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
          <input
            type="date"
            value={selectedDate}
            min={TODAY}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPublishPanel((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <Radio className="h-3.5 w-3.5" />
            <span>{showPublishPanel ? 'إغلاق نموذج الإتاحة' : 'إتاحة مواعيد للاعبين (احجز ميعاد)'}</span>
          </button>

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
      </div>

      {/* Publish Available Slots Panel */}
      {showPublishPanel && (
        <form
          onSubmit={handlePublishSubmit}
          className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs dark:border-emerald-500/30 dark:bg-slate-900 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                نشر مواعيد متاحة للاعبين في قسم "احجز ميعاد"
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                حدّد الملعب والتاريخ والساعات ورقم الهاتف الخاص باستلام التحويلات لهذه المواعيد
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                الملعب
              </label>
              <select
                value={pubPitchId}
                onChange={(e) => handlePublishPitchChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {pitches.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                التاريخ
              </label>
              <input
                type="date"
                min={TODAY}
                value={pubDate}
                onChange={(e) => setPubDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                التقسيمة
              </label>
              <select
                value={pubFormat}
                onChange={(e) => setPubFormat(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="5v5">5 ضد 5</option>
                <option value="7v7">7 ضد 7</option>
                <option value="8v8">8 ضد 8</option>
                <option value="11v11">11 ضد 11</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                السعر (ج.م)
              </label>
              <input
                type="number"
                min={50}
                value={pubPrice}
                onChange={(e) => setPubPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                رقم الهاتف للتحويل *
              </label>
              <input
                type="tel"
                dir="ltr"
                value={pubPhone}
                onChange={(e) => setPubPhone(e.target.value)}
                placeholder="010xxxxxxxx"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-right text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
              اختر الساعات المتاحة:
            </label>
            <div className="flex flex-wrap gap-2">
              {PUBLISH_HOURS.map((h) => {
                const selected = pubHours.includes(h);
                const past = isPastSlotMoment(pubDate, h, now);
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => togglePubHour(h)}
                    disabled={past}
                    title={past ? 'الموعد ده عدّى' : undefined}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      past
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-500'
                        : selected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {formatHour(h)}
                  </button>
                );
              })}
            </div>
          </div>

          {pubError && (
            <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-700">
              {pubError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPublishPanel(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={pubBusy}
              className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {pubBusy ? 'جاري النشر...' : `نشر (${pubHours.length}) موعد متاح`}
            </button>
          </div>
        </form>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/70 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> مؤكد
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> في انتظار تأكيد التحويل
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> منشور ومتاح للاعبين
        </span>
        <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 sm:mr-auto">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>اضغط على أي ساعة فاضية للحجز اليدوي أو استخدم "إتاحة مواعيد للاعبين"</span>
        </span>
      </div>

      {/* MOBILE VIEW */}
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
            const publishedSlot = getPublishedSlot(activeMobilePitch.id, hour);
            const price = calculateSlotPrice(
              activeMobilePitch.basePrice,
              hour,
              pricingRules
            );
            const past = hourIsPast(hour);

            if (statusFilter === 'free' && booking) return null;
            if (statusFilter === 'booked' && !booking) return null;
            if (statusFilter === 'dead' && price.ruleType !== 'dead') return null;

            // موعد ساعته عدّت ومش محجوز — بيتعرض مقفول ومكتوب عليه «انتهى»
            if (past && !booking) {
              return (
                <div
                  key={hour}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-100/70 p-3.5 text-right dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-white/70 px-2.5 py-1 text-xs font-extrabold text-slate-400 dark:bg-slate-900/60 dark:text-slate-500">
                      {formatHour(hour)}
                    </span>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500">
                      انتهى
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    موعد عدّى
                  </span>
                </div>
              );
            }

            if (!booking) {
              const isDead = price.ruleType === 'dead';
              return (
                <div
                  key={hour}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-right transition ${
                    publishedSlot
                      ? 'border-sky-300 bg-sky-50/70 dark:border-sky-500/40 dark:bg-sky-500/10'
                      : isDead
                        ? 'border-dashed border-violet-300 bg-violet-50/70 dark:border-violet-500/40 dark:bg-violet-500/10'
                        : 'border-dashed border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onOpenNewBooking({
                        pitchId: activeMobilePitch.id,
                        date: selectedDate,
                        hour,
                      })
                    }
                    className="flex flex-1 items-center gap-3 text-right"
                  >
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {formatHour(hour)}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {publishedSlot ? 'متاح للاعبين أونلاين' : 'متاح (غير منشور)'}
                      </p>
                      {publishedSlot?.ownerPhone && (
                        <p className="text-[10px] font-bold text-sky-700 dark:text-sky-300" dir="ltr">
                          📞 {publishedSlot.ownerPhone}
                        </p>
                      )}
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      {formatEGP(publishedSlot?.price || price.finalPrice)}
                    </span>
                    {publishedSlot && onDeleteAvailableSlot && (
                      <button
                        type="button"
                        onClick={() => onDeleteAvailableSlot(publishedSlot.id)}
                        className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                        title="إلغاء نشر الموعد"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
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
                      {booking.bookingCode || booking.source}
                    </p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {formatEGP(booking.totalPrice)}
                  </p>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {isPending ? 'بانتظار التأكيد' : 'مؤكد'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP VIEW */}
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
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>{pitch.size} • الأساسي {formatEGP(pitch.basePrice)}</span>
                    {pitch.ownerPhone && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400" dir="ltr">
                        <Phone className="h-3 w-3" /> {pitch.ownerPhone}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {ALL_HOURS.map((hour) => {
              const rowPast = hourIsPast(hour);
              const rowSlots = visiblePitches.map((p) => ({
                pitch: p,
                booking: getBookingForSlot(p.id, hour),
                publishedSlot: getPublishedSlot(p.id, hour),
                price: calculateSlotPrice(p.basePrice, hour, pricingRules),
              }));

              if (statusFilter === 'free' && rowSlots.every((s) => Boolean(s.booking))) {
                return null;
              }
              if (statusFilter === 'booked' && rowSlots.every((s) => !s.booking)) {
                return null;
              }
              if (statusFilter === 'dead' && rowSlots.every((s) => s.price.ruleType !== 'dead')) {
                return null;
              }

              return (
                <tr key={hour} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-2.5 align-middle">
                    <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      {formatHour(hour)}
                    </span>
                  </td>

                  {rowSlots.map(({ pitch, booking, publishedSlot, price }) => {
                    if (!booking && rowPast) {
                      return (
                        <td
                          key={pitch.id}
                          className="border-r border-slate-100 p-2 align-middle dark:border-slate-800"
                        >
                          <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3 py-2 text-right dark:border-slate-800 dark:bg-slate-800/40">
                            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                              انتهى
                            </span>
                            <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                              <Clock className="h-3.5 w-3.5" />
                              موعد عدّى
                            </span>
                          </div>
                        </td>
                      );
                    }

                    if (!booking) {
                      const isDead = price.ruleType === 'dead';
                      return (
                        <td
                          key={pitch.id}
                          className="border-r border-slate-100 p-2 align-middle dark:border-slate-800"
                        >
                          <div
                            className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right transition ${
                              publishedSlot
                                ? 'border-sky-300 bg-sky-50/70 dark:border-sky-500/35 dark:bg-sky-500/10'
                                : isDead
                                  ? 'border-dashed border-violet-200 bg-violet-50/50 dark:border-violet-500/30 dark:bg-violet-500/10'
                                  : 'border-dashed border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                onOpenNewBooking({
                                  pitchId: pitch.id,
                                  date: selectedDate,
                                  hour,
                                })
                              }
                              className="flex flex-1 items-center justify-between gap-2 text-right"
                            >
                              <div>
                                <span
                                  className={`text-xs font-bold ${
                                    publishedSlot
                                      ? 'text-sky-700 dark:text-sky-300'
                                      : isDead
                                        ? 'text-violet-700 dark:text-violet-300'
                                        : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {publishedSlot ? 'متاح للاعبين أونلاين' : 'متاح (حجز يدوي)'}
                                </span>
                                {publishedSlot?.ownerPhone && (
                                  <p className="mt-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300" dir="ltr">
                                    📞 {publishedSlot.ownerPhone}
                                  </p>
                                )}
                                {!publishedSlot && price.badge && (
                                  <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-violet-600 dark:text-violet-400">
                                    <Sparkles className="h-3 w-3" />
                                    {price.badge}
                                  </p>
                                )}
                              </div>
                              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                                {formatEGP(publishedSlot?.price || price.finalPrice)}
                              </span>
                            </button>

                            {publishedSlot && onDeleteAvailableSlot ? (
                              <button
                                type="button"
                                onClick={() => onDeleteAvailableSlot(publishedSlot.id)}
                                className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20"
                                title="إلغاء إتاحة الموعد"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenNewBooking({
                                    pitchId: pitch.id,
                                    date: selectedDate,
                                    hour,
                                  })
                                }
                                className="rounded-lg p-1 text-slate-400 hover:text-emerald-600"
                                title="تسجيل حجز"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            )}
                          </div>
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
                              {booking.bookingCode || booking.source}
                            </p>
                          </div>

                          <div className="shrink-0 text-left">
                            <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                              {formatEGP(booking.totalPrice)}
                            </p>
                            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                              {isPending ? 'بانتظار التأكيد' : 'مؤكد'}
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
