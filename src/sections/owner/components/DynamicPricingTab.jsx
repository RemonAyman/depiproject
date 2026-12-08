import { useState } from 'react';
import { Sun, Flame, Moon, Sparkles } from 'lucide-react';
import { ALL_HOURS } from '../data/mockData';
import { formatEGP, formatHour } from '../utils/formatters';
import { calculateSlotPrice } from '../utils/bookingEngine';

export default function DynamicPricingTab({
  pitches,
  pricingRules,
  onUpdatePricingRules,
}) {
  const [previewPitchId, setPreviewPitchId] = useState(pitches[0]?.id || '');
  const previewPitch =
    pitches.find((p) => p.id === previewPitchId) || pitches[0];

  const updateRule = (key, patch) => {
    onUpdatePricingRules({
      ...pricingRules,
      [key]: {
        ...pricingRules[key],
        ...patch,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Rules Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Dead Hours */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400">
                <Sun className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  خصم الساعات الميتة
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatHour(pricingRules.deadHours.startHour)} -{' '}
                  {formatHour(pricingRules.deadHours.endHour)}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={pricingRules.deadHours.enabled}
              onChange={(e) =>
                updateRule('deadHours', { enabled: e.target.checked })
              }
              className="h-5 w-5 accent-violet-600"
            />
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>نسبة الخصم</span>
              <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                -{pricingRules.deadHours.discountPercent}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              disabled={!pricingRules.deadHours.enabled}
              value={pricingRules.deadHours.discountPercent}
              onChange={(e) =>
                updateRule('deadHours', {
                  discountPercent: Number(e.target.value),
                })
              }
              className="w-full accent-violet-600"
            />
          </div>
        </div>

        {/* Peak Hours */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  تسعير ساعات الذروة
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatHour(pricingRules.peakHours.startHour)} -{' '}
                  {formatHour(pricingRules.peakHours.endHour)}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={pricingRules.peakHours.enabled}
              onChange={(e) =>
                updateRule('peakHours', { enabled: e.target.checked })
              }
              className="h-5 w-5 accent-amber-600"
            />
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>نسبة الزيادة</span>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                +{pricingRules.peakHours.surchargePercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={5}
              disabled={!pricingRules.peakHours.enabled}
              value={pricingRules.peakHours.surchargePercent}
              onChange={(e) =>
                updateRule('peakHours', {
                  surchargePercent: Number(e.target.value),
                })
              }
              className="w-full accent-amber-600"
            />
          </div>
        </div>

        {/* Late Night */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400">
                <Moon className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  منتصف الليل
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  12:00 ص - 2:00 ص
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={pricingRules.lateNight.enabled}
              onChange={(e) =>
                updateRule('lateNight', { enabled: e.target.checked })
              }
              className="h-5 w-5 accent-sky-600"
            />
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>نسبة الخصم</span>
              <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                -{pricingRules.lateNight.discountPercent}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              step={5}
              disabled={!pricingRules.lateNight.enabled}
              value={pricingRules.lateNight.discountPercent}
              onChange={(e) =>
                updateRule('lateNight', {
                  discountPercent: Number(e.target.value),
                })
              }
              className="w-full accent-sky-600"
            />
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              معاينة الأسعار على مدار اليوم
            </h3>
          </div>

          {pitches.length > 0 && (
            <select
              value={previewPitch?.id || ''}
              onChange={(e) => setPreviewPitchId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {pitches.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatEGP(p.basePrice)})
                </option>
              ))}
            </select>
          )}
        </div>

        {!previewPitch ? (
          <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs font-bold text-slate-500 dark:border-slate-700 dark:text-slate-400">
            أضف ملعباً أولاً لمعاينة الأسعار الديناميكية لساعاته
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
            {ALL_HOURS.map((hour) => {
              const p = calculateSlotPrice(
                previewPitch.basePrice,
                hour,
                pricingRules
              );
              const styles = {
                dead: 'border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-200',
                peak: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200',
                late: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200',
                standard:
                  'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
              }[p.ruleType];

              return (
                <div
                  key={hour}
                  className={`rounded-xl border p-3 text-center ${styles}`}
                >
                  <p className="text-xs font-extrabold">{formatHour(hour)}</p>
                  <p className="mt-1 text-base font-extrabold">
                    {formatEGP(p.finalPrice)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold opacity-80">
                    {p.badge || 'أساسي'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
