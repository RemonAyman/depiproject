import { useState } from 'react';
import {
  ShieldCheck,
  Hourglass,
  CheckCircle2,
  UserPlus,
  Bell,
  Trash2,
} from 'lucide-react';
import { ALL_HOURS, TODAY, TOMORROW } from '../data/mockData';
import { formatHour, formatArabicDate } from '../utils/formatters';

export default function WaitlistTab({
  pitches,
  bookings,
  waitlist,
  depositSettings,
  onUpdateDepositSettings,
  onPromoteWaitlist,
  onAddWaitlistEntry,
  onRemoveWaitlistEntry,
}) {
  const [playerName, setPlayerName] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');
  const [pitchId, setPitchId] = useState(pitches[0]?.id || '');
  const [date, setDate] = useState(TODAY);
  const [preferredHour, setPreferredHour] = useState(20);

  const isSlotFree = (w) =>
    !bookings.some(
      (b) =>
        b.pitchId === w.pitchId &&
        b.date === w.date &&
        b.hour === w.preferredHour &&
        b.status !== 'cancelled'
    );

  const handleAdd = (e) => {
    e.preventDefault();
    const targetPitchId = pitchId || pitches[0]?.id;
    if (!targetPitchId || !playerName.trim() || !playerPhone.trim()) return;
    onAddWaitlistEntry({
      id: `WL-${Math.floor(100 + Math.random() * 900)}`,
      playerName: playerName.trim(),
      playerPhone: playerPhone.trim(),
      pitchId: targetPitchId,
      date,
      preferredHour: Number(preferredHour),
      requestedAt: 'الآن',
      status: 'waiting',
    });
    setPlayerName('');
    setPlayerPhone('');
  };

  return (
    <div className="space-y-6">
      {/* Deposit Policy */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                سياسة العربون التلقائية
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                اضبط نسبة العربون ومهلة الإلغاء لتقليل الإلغاءات في آخر لحظة
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              نسبة العربون المطلوبة (%)
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={depositSettings.depositPercent}
                onChange={(e) =>
                  onUpdateDepositSettings({
                    ...depositSettings,
                    depositPercent: Number(e.target.value),
                  })
                }
                className="flex-1 accent-emerald-600"
              />
              <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-extrabold text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-400">
                {depositSettings.depositPercent}%
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              آخر موعد للإلغاء باسترداد العربون
            </label>
            <select
              value={depositSettings.freeCancelHours}
              onChange={(e) =>
                onUpdateDepositSettings({
                  ...depositSettings,
                  freeCancelHours: Number(e.target.value),
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value={3}>قبل المباراة بـ 3 ساعات</option>
              <option value={6}>قبل المباراة بـ 6 ساعات</option>
              <option value={12}>قبل المباراة بـ 12 ساعة</option>
              <option value={24}>قبل المباراة بـ 24 ساعة</option>
            </select>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              مهلة تأكيد حجز التليفون
            </label>
            <select
              value={depositSettings.pendingHoldMinutes}
              onChange={(e) =>
                onUpdateDepositSettings({
                  ...depositSettings,
                  pendingHoldMinutes: Number(e.target.value),
                })
              }
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value={15}>15 دقيقة</option>
              <option value={30}>30 دقيقة</option>
              <option value={60}>60 دقيقة</option>
            </select>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              تنبيه قائمة الانتظار عند الإلغاء
            </span>
            <button
              onClick={() =>
                onUpdateDepositSettings({
                  ...depositSettings,
                  autoPromoteWaitlist: !depositSettings.autoPromoteWaitlist,
                })
              }
              className={`mt-2 rounded-lg px-3 py-2 text-xs font-extrabold transition ${
                depositSettings.autoPromoteWaitlist
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
              }`}
            >
              {depositSettings.autoPromoteWaitlist ? 'مفعّل' : 'معطّل'}
            </button>
          </div>
        </div>
      </div>

      {/* Waitlist Queue + Add Form */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Hourglass className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              قائمة الانتظار ({waitlist.length})
            </h3>
          </div>

          {waitlist.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center text-xs font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">
              قائمة الانتظار فاضية — أضف أي لاعب منتظر ميعاد محجوز من الفورم
            </div>
          ) : (
            <div className="space-y-3">
              {waitlist.map((w) => {
                const pitch = pitches.find((p) => p.id === w.pitchId);
                const freeNow = isSlotFree(w);

                return (
                  <div
                    key={w.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 transition ${
                      freeNow
                        ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/60'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {w.playerName}
                        </span>
                        <span
                          className="text-xs font-semibold text-slate-500 dark:text-slate-400"
                          dir="ltr"
                        >
                          {w.playerPhone}
                        </span>
                        {freeNow ? (
                          <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                            الميعاد متاح الآن!
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            في انتظار الإلغاء
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {pitch?.name || 'ملعب'} • {formatArabicDate(w.date)}{' '}
                        الساعة{' '}
                        <span className="font-bold">
                          {formatHour(w.preferredHour)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {freeNow && pitch ? (
                        <button
                          onClick={() => onPromoteWaitlist(w)}
                          className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>تسكين وتأكيد الحجز</span>
                        </button>
                      ) : (
                        <span className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                          <Bell className="h-3.5 w-3.5" />
                          منتظر
                        </span>
                      )}

                      <button
                        onClick={() => onRemoveWaitlistEntry(w.id)}
                        className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add to Waitlist Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              إضافة لقائمة الانتظار
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            سجل اللاعب هنا ولو الميعاد اتلغى تقدر تسكّنه بضغطة واحدة
          </p>

          {pitches.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              أضف ملعباً أولاً لتتمكن من إضافة لاعبين لقائمة الانتظار
            </p>
          ) : (
            <form onSubmit={handleAdd} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  اسم اللاعب
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="الاسم"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  رقم الموبايل
                </label>
                <input
                  type="tel"
                  value={playerPhone}
                  onChange={(e) => setPlayerPhone(e.target.value)}
                  placeholder="010xxxxxxxx"
                  dir="ltr"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-right text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  الملعب
                </label>
                <select
                  value={pitchId || pitches[0]?.id}
                  onChange={(e) => setPitchId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {pitches.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    اليوم
                  </label>
                  <select
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value={TODAY}>اليوم</option>
                    <option value={TOMORROW}>غداً</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    الساعة
                  </label>
                  <select
                    value={preferredHour}
                    onChange={(e) => setPreferredHour(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {ALL_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                إضافة لقائمة الانتظار
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
