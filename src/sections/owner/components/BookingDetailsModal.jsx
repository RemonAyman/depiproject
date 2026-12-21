import { useState } from 'react';
import {
  X,
  Phone,
  CheckCircle2,
  Banknote,
  Trash2,
  Clock,
} from 'lucide-react';
import {
  formatEGP,
  formatHourRange,
  formatArabicDate,
} from '../utils/formatters';

export default function BookingDetailsModal({
  booking,
  pitch,
  matchingWaitlistCount,
  onClose,
  onMarkPaidFull,
  onConfirmDeposit,
  onCollectPartial,
  onCancelBooking,
}) {
  const [partial, setPartial] = useState('');
  if (!booking) return null;

  const remaining = Math.max(0, booking.totalPrice - booking.depositPaid);

  const statusConfig = {
    confirmed: {
      label: 'حجز مؤكد',
      classes:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    },
    pending_deposit: {
      label: 'في انتظار العربون',
      classes:
        'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    },
    cancelled: {
      label: 'ملغي',
      classes:
        'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
    },
  };

  const badge = statusConfig[booking.status] || statusConfig.confirmed;

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-4">
      <div className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)] dark:border dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {booking.bookingCode || booking.id}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${badge.classes}`}
            >
              {badge.label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body — بيسكرول لوحده عشان كل تفاصيل الفاتورة توصل على أي شاشة */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
          {/* Pitch & Time */}
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {pitch?.name || booking.pitchName || 'ملعب'}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                {formatArabicDate(booking.date)} ({booking.date}) •{' '}
                {booking.timeLabel || formatHourRange(booking.hour)}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                {booking.source}
              </span>
            </div>
            {(booking.ownerPhone || pitch?.ownerPhone) && (
              <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                رقم التحويل المرتبط بالحجز:{' '}
                <span dir="ltr">{booking.ownerPhone || pitch?.ownerPhone}</span>
              </p>
            )}
          </div>

          {/* Customer */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div>
              <p className="text-xs font-bold text-slate-400">بيانات اللاعب</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">
                {booking.customerName}
              </p>
              <p
                className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400"
                dir="ltr"
              >
                {booking.customerPhone || 'بدون رقم'}
              </p>
              {booking.customerEmail && !booking.customerEmail.endsWith('.local') && (
                <p className="mt-0.5 text-[11px] text-slate-400" dir="ltr">
                  {booking.customerEmail}
                </p>
              )}
            </div>
            {booking.customerPhone && (
              <a
                href={`tel:${booking.customerPhone}`}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300"
              >
                <Phone className="h-4 w-4" />
                <span>اتصال</span>
              </a>
            )}
          </div>

          {/* Financials */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-[11px] font-bold text-slate-400">الإجمالي</p>
              <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                {formatEGP(booking.totalPrice)}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                المدفوع
              </p>
              <p className="mt-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                {formatEGP(booking.depositPaid)}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
              <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                المتبقي
              </p>
              <p className="mt-1 text-sm font-extrabold text-amber-700 dark:text-amber-300">
                {formatEGP(remaining)}
              </p>
            </div>
          </div>

          {booking.notes && (
            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <span className="font-bold">ملاحظات: </span>
              {booking.notes}
            </p>
          )}

          {/* Payment + transfer proof */}
          {booking.paymentMethod && (
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-400">طريقة الدفع</p>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                {booking.paymentMethod}
              </p>
              {booking.proofImage ? (
                <a href={booking.proofImage} target="_blank" rel="noreferrer" className="mt-2 inline-block">
                  <img
                    src={booking.proofImage}
                    alt="صورة التحويل"
                    className="h-36 w-36 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                  />
                  <span className="mt-1 block text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    افتح صورة التحويل
                  </span>
                </a>
              ) : /تحويل/.test(booking.paymentMethod) ? (
                <p className="mt-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  مفيش صورة تحويل مرفوعة
                </p>
              ) : null}
            </div>
          )}

          {/* Actions */}
          {booking.status !== 'cancelled' && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex flex-wrap gap-2">
                {booking.status === 'pending_deposit' && (
                  <button
                    onClick={() => onConfirmDeposit(booking.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    تأكيد الحجز / استلام التحويل
                  </button>
                )}

                {remaining > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={remaining}
                      value={partial}
                      onChange={(event) => setPartial(event.target.value)}
                      placeholder={`مبلغ جزئي (المتبقي ${formatEGP(remaining)})`}
                      className="w-44 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      onClick={() => onCollectPartial?.(booking.id, partial)}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Banknote className="h-4 w-4" />
                      تحصيل المبلغ
                    </button>
                    <button
                      onClick={() => onMarkPaidFull(booking.id)}
                      className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    >
                      تحصيل المتبقي كله ({formatEGP(remaining)})
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => onCancelBooking(booking.id)}
                className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
                <span>
                  إلغاء الحجز
                  {matchingWaitlistCount > 0
                    ? ` (${matchingWaitlistCount} بالانتظار)`
                    : ''}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
