import { useState, useMemo, useEffect } from 'react';
import { X, ShieldAlert, CheckCircle2, Sparkles, Clock } from 'lucide-react';
import { ALL_HOURS, TODAY, TOMORROW, DAY_AFTER, UPCOMING_DAYS } from '../data/mockData';
import {
  formatEGP,
  formatHour,
  formatArabicDate,
} from '../utils/formatters';
import {
  calculateSlotPrice,
  checkBookingConflict,
} from '../utils/bookingEngine';
import { isPastSlotMoment } from '../../../lib/slotTime.js';

export default function BookingModal({
  isOpen,
  onClose,
  pitches,
  bookings,
  pricingRules,
  depositSettings,
  initialPrefill,
  onCreateBooking,
  onConflictBlocked,
}) {
  const [pitchId, setPitchId] = useState(
    initialPrefill?.pitchId || pitches[0]?.id || ''
  );
  const [date, setDate] = useState(initialPrefill?.date || TODAY);
  const [hour, setHour] = useState(initialPrefill?.hour ?? 18);
  const [now, setNow] = useState(() => new Date());
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [source, setSource] = useState('تليفون (إدخال يدوي)');
  const [paymentMethod, setPaymentMethod] = useState('كاش في الملعب');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // الساعة بتتحرك، فلو النافذة فاضلة مفتوحة والموعد عدّى بنقفله على طول
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  // الساعات اللي لسه ما عدّتش في اليوم المختار — المواعيد اللي عدّت مش بتتعرض للحجز
  const bookableHours = useMemo(
    () => ALL_HOURS.filter((h) => !isPastSlotMoment(date, h, now)),
    [date, now]
  );
  const hourIsPast = isPastSlotMoment(date, hour, now);

  useEffect(() => {
    if (bookableHours.length === 0) return;
    if (!bookableHours.includes(Number(hour))) {
      setHour(bookableHours[0]);
      setErrorMsg('');
    }
  }, [bookableHours, hour]);

  const selectedPitch = useMemo(
    () => pitches.find((p) => p.id === pitchId) || pitches[0],
    [pitches, pitchId]
  );

  const priceInfo = useMemo(() => {
    if (!selectedPitch) return { basePrice: 0, finalPrice: 0, badge: null };
    return calculateSlotPrice(
      selectedPitch.basePrice,
      Number(hour),
      pricingRules
    );
  }, [selectedPitch, hour, pricingRules]);

  const conflict = useMemo(
    () =>
      checkBookingConflict({
        bookings,
        pitches,
        pitchId,
        date,
        hour: Number(hour),
        allHours: ALL_HOURS,
      }),
    [bookings, pitches, pitchId, date, hour]
  );

  const suggestedDeposit = Math.round(
    (priceInfo.finalPrice * depositSettings.depositPercent) / 100
  );
  const [depositPaid, setDepositPaid] = useState(suggestedDeposit);

  const handleSelectSuggestion = (s) => {
    setPitchId(s.pitchId);
    setHour(s.hour);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedPitch) {
      setErrorMsg('من فضلك أضف ملعباً أولاً.');
      return;
    }

    // حماية تانية قبل الإرسال: الموعد اللي ساعته عدّت مايتحجزش حتى لو النافذة مفتوحة من بدري
    if (isPastSlotMoment(date, hour, new Date())) {
      setErrorMsg(
        `الموعد ${formatHour(hour)} يوم ${formatArabicDate(date)} عدّى خلاص، اختار ساعة جاية.`
      );
      setNow(new Date());
      return;
    }

    if (conflict.hasConflict) {
      onConflictBlocked?.();
      setErrorMsg(
        `تم منع الحجز المزدوج! الميعاد محجوز بالفعل باسم "${conflict.conflictBooking.customerName}". اختر ميعاداً بديلاً.`
      );
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('من فضلك أدخل اسم العميل ورقم الموبايل.');
      return;
    }

    const total = priceInfo.finalPrice;
    const paid = Math.min(Math.max(0, Number(depositPaid) || 0), total);

    const newBooking = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      pitchId: selectedPitch.id,
      date,
      hour: Number(hour),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      source,
      paymentMethod,
      totalPrice: total,
      depositPaid: paid,
      status: paid === 0 ? 'pending_deposit' : 'confirmed',
      notes: notes.trim(),
    };

    onCreateBooking(newBooking).then((result) => {
      if (result && result.ok === false) {
        setErrorMsg(result.message || 'تعذر حفظ الحجز');
        return;
      }
      onClose();
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              إضافة حجز جديد
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              يتم فحص التضارب تلقائياً لمنع الحجز المزدوج
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Pitch, Date, Hour, Dynamic Price */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                الملعب
              </label>
              <select
                value={pitchId}
                onChange={(e) => setPitchId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {pitches.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — الأساسي {formatEGP(p.basePrice)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                اليوم
              </label>
              <select
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {UPCOMING_DAYS.map((iso, index) => (
                  <option key={iso} value={iso}>
                    {index === 0 ? 'اليوم' : index === 1 ? 'غداً' : formatArabicDate(iso)} ({iso})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                الساعة
              </label>
              <select
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {bookableHours.map((h) => (
                  <option key={h} value={h}>
                    {formatHour(h)}
                  </option>
                ))}
                {bookableHours.length === 0 && (
                  <option value="">مفيش ساعات متبقية النهاردة</option>
                )}
              </select>
              {bookableHours.length < ALL_HOURS.length && (
                <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  <Clock className="h-3 w-3 shrink-0" />
                  <span>المواعيد اللي عدّت اتقفلت ومش متاحة للحجز</span>
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                سعر الساعة
              </label>
              <div className="flex h-[42px] items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                  {formatEGP(priceInfo.finalPrice)}
                </span>
                {priceInfo.badge && (
                  <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
            </div>
          </div>

          {priceInfo.badge && (
            <div className="flex items-center justify-between rounded-xl bg-violet-50 px-3.5 py-2 text-xs font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              <span>التسعير الديناميكي: {priceInfo.badge}</span>
              <span className="line-through opacity-70">
                {formatEGP(priceInfo.basePrice)}
              </span>
            </div>
          )}

          {/* Double-Booking Prevention Alert */}
          {conflict.hasConflict ? (
            <div className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4 dark:border-rose-500/50 dark:bg-rose-500/10">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="flex-1">
                  <h4 className="text-sm font-extrabold text-rose-800 dark:text-rose-300">
                    تم منع الحجز المزدوج تلقائياً!
                  </h4>
                  <p className="mt-1 text-xs text-rose-700 dark:text-rose-200">
                    الساعة <span className="font-bold">{formatHour(hour)}</span>{' '}
                    على <span className="font-bold">{selectedPitch?.name}</span>{' '}
                    محجوزة بالفعل باسم{' '}
                    <span className="font-bold underline">
                      {conflict.conflictBooking.customerName}
                    </span>
                    .
                  </p>
                  {conflict.suggestions.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-1.5 text-[11px] font-bold text-rose-800 dark:text-rose-300">
                        مواعيد بديلة متاحة (اضغط للاختيار):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {conflict.suggestions.map((s, idx) => (
                          <button
                            type="button"
                            key={idx}
                            onClick={() => handleSelectSuggestion(s)}
                            className="rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                          >
                            {formatHour(s.hour)} — {s.pitchName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : hourIsPast ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Clock className="h-4 w-4 shrink-0" />
              <span>الموعد ده عدّى خلاص — مش متاح للحجز</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>الموعد متاح بالكامل — لا يوجد تعارض</span>
            </div>
          )}

          {/* Customer Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                اسم العميل *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثال: أحمد علي"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                رقم الموبايل *
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="010xxxxxxxx"
                dir="ltr"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-right text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
          </div>

          {/* Source, Payment, Deposit */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                مصدر الحجز
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>تليفون (إدخال يدوي)</option>
                <option>واتساب</option>
                <option>حضور للملعب</option>
                <option>أونلاين</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                طريقة الدفع
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>كاش في الملعب</option>
                <option>انستاباي</option>
                <option>فودافون كاش</option>
                <option>بطاقة بنكية</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                العربون المدفوع (ج.م)
              </label>
              <input
                type="number"
                min={0}
                max={priceInfo.finalPrice}
                value={depositPaid}
                onChange={(e) => setDepositPaid(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <div className="mt-1.5 flex gap-1">
                <button
                  type="button"
                  onClick={() => setDepositPaid(0)}
                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setDepositPaid(suggestedDeposit)}
                  className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                >
                  عربون ({suggestedDeposit})
                </button>
                <button
                  type="button"
                  onClick={() => setDepositPaid(priceInfo.finalPrice)}
                  className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                >
                  كامل
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              ملاحظات (اختياري)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي ملاحظات على الحجز..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={hourIsPast}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition ${
                hourIsPast
                  ? 'cursor-not-allowed bg-slate-400 dark:bg-slate-600'
                  : conflict.hasConflict
                    ? 'bg-rose-500 hover:bg-rose-600'
                    : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {hourIsPast
                ? 'الموعد عدّى'
                : conflict.hasConflict
                  ? 'تعارض! غير الميعاد'
                  : 'تأكيد الحجز'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
