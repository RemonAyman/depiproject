import { useState } from 'react';
import { MapPin, Plus, Edit3, Trash2, Check, X, Phone, CalendarPlus } from 'lucide-react';
import { formatEGP } from '../utils/formatters';

const GOVERNORATES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية'];

export default function PitchesTab({
  pitches,
  defaultOwnerPhone = '',
  defaultGovernorate = 'القاهرة',
  onAddPitch,
  onUpdatePitch,
  onDeletePitch,
  onManageSchedule,
}) {
  const [name, setName] = useState('');
  const [governorate, setGovernorate] = useState(defaultGovernorate || 'القاهرة');
  const [size, setSize] = useState('خماسي (5×5)');
  const [basePrice, setBasePrice] = useState(350);
  const [area, setArea] = useState('');
  const [ownerPhone, setOwnerPhone] = useState(defaultOwnerPhone || '');
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState(350);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('من فضلك أدخل اسم الملعب.');
      return;
    }
    const phoneVal = ownerPhone.trim() || defaultOwnerPhone.trim();
    if (!phoneVal) {
      setFormError('من فضلك أدخل رقم الهاتف الخاص باستلام تحويلات الحجز.');
      return;
    }
    const ok = await onAddPitch({
      name: name.trim(),
      governorate,
      size,
      basePrice: Number(basePrice) || 350,
      area: area.trim() || governorate,
      ownerPhone: phoneVal,
    });
    if (ok !== false) {
      setName('');
      setArea('');
      setBasePrice(350);
    }
  };

  const startEdit = (pitch) => {
    setEditingId(pitch.id);
    setEditName(pitch.name);
    setEditPrice(pitch.basePrice);
    setEditPhone(pitch.ownerPhone || defaultOwnerPhone || '');
  };

  const saveEdit = async (id) => {
    if (!editName.trim() || !editPhone.trim()) return;
    await onUpdatePitch(id, {
      name: editName.trim(),
      basePrice: Number(editPrice) || 350,
      ownerPhone: editPhone.trim(),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Add Pitch Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
            <Plus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              إضافة ملعب جديد
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              أضف بيانات ملعبك ورقم الهاتف الخاص باستلام تحويلات الحجز ليظهر للاعبين في "احجز ميعاد"
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              اسم الملعب *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: ملعب النجوم 1"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              المحافظة
            </label>
            <select
              value={governorate}
              onChange={(e) => setGovernorate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {GOVERNORATES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              المقاس
            </label>
            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option>خماسي (5×5)</option>
              <option>سباعي (7×7)</option>
              <option>ثماني (8×8)</option>
              <option>قانوني (11×11)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              سعر الساعة (ج.م) *
            </label>
            <input
              type="number"
              min={50}
              step={10}
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              رقم هاتف التحويلات *
            </label>
            <input
              type="tel"
              dir="ltr"
              value={ownerPhone}
              onChange={(e) => setOwnerPhone(e.target.value)}
              placeholder="010xxxxxxxx"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-right text-sm font-bold outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
              المنطقة / العنوان التفصيلي
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="مثال: شارع عباس العقاد، مدينة نصر"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-end justify-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              <span>حفظ وإضافة الملعب</span>
            </button>
          </div>
        </form>

        {formError && (
          <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            {formError}
          </p>
        )}
      </div>

      {/* Pitches List */}
      {pitches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
          <MapPin className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="mt-3 text-sm font-bold text-slate-600 dark:text-slate-300">
            لم تقم بإضافة أي ملعب بعد
          </p>
          <p className="mt-1 text-xs text-slate-400">
            استخدم الفورم بالأعلى لإضافة ملعبك الأول ثم أضف المواعيد المتاحة
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pitches.map((pitch) => {
            const isEditing = editingId === pitch.id;
            return (
              <div
                key={pitch.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">
                        اسم الملعب
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-xl border border-emerald-400 px-3 py-2 text-sm font-bold outline-none dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">
                        سعر الساعة (ج.م)
                      </label>
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-full rounded-xl border border-emerald-400 px-3 py-2 text-sm font-bold outline-none dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">
                        رقم هاتف التحويلات
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full rounded-xl border border-emerald-400 px-3 py-2 text-right text-sm font-bold outline-none dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveEdit(pitch.id)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-4 w-4" /> حفظ
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {pitch.name}
                        </h4>
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          {pitch.size}
                        </span>
                      </div>
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5" />
                        {pitch.governorate ? `${pitch.governorate} — ` : ''}{pitch.area}
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        <Phone className="h-3.5 w-3.5" />
                        <span>رقم التحويل:</span>
                        <span dir="ltr">{pitch.ownerPhone || 'غير مسجل'}</span>
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] text-slate-400">
                            السعر الأساسي للساعة
                          </p>
                          <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                            {formatEGP(pitch.basePrice)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => startEdit(pitch)}
                            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            title="تعديل"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDeletePitch(pitch.id)}
                            className="rounded-xl border border-slate-200 p-2 text-rose-500 hover:border-rose-200 hover:bg-rose-50 dark:border-slate-700 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10"
                            title="حذف الملعب"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {onManageSchedule && (
                        <button
                          type="button"
                          onClick={() => onManageSchedule(pitch.id)}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
                        >
                          <CalendarPlus className="h-4 w-4" />
                          <span>إضافة مواعيد متاحة لهذا الملعب</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
