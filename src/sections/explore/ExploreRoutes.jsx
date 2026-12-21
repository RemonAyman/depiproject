import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useParams } from 'react-router-dom';
import { MapPin, Star, Layers, Users, ArrowRight, CalendarCheck, Loader2 } from 'lucide-react';
import { SearchPage } from './features/search';
import { TURF_LABELS, SIZE_LABELS } from './features/search/constants/searchOptions';
import { API } from '../../lib/api.js';

function hourLabel(hour) {
  const h = Number(hour) % 24;
  const suffix = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${suffix}`;
}

function PitchDetails() {
  const { id } = useParams();
  const [pitch, setPitch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`${API}/pitches/${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('الملعب ده مش موجود'))))
      .then((data) => {
        if (alive) {
          setPitch(data);
          setError('');
        }
      })
      .catch((err) => {
        if (alive) setError(err.message || 'تعذر تحميل بيانات الملعب');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const imageUrl = pitch?.imageUrl || '';
  const formats = pitch?.formats?.length ? pitch.formats : pitch?.pitchSize ? [pitch.pitchSize] : [];

  return (
    <div
      dir="rtl"
      className="min-h-[calc(100vh-64px)] bg-[#07110b] text-[#f1f7f3] flex items-center justify-center p-6"
    >
      <div className="max-w-lg w-full bg-[#0e1e15] rounded-2xl border border-[#1f3d2b] p-6 shadow-[var(--shadow-lg)] space-y-5">
        {loading ? (
          <p className="flex items-center justify-center gap-2 text-sm text-[#93b09e] py-10">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>جاري تحميل بيانات الملعب…</span>
          </p>
        ) : error ? (
          <div className="space-y-3 text-center py-6">
            <h1 className="text-xl font-extrabold text-[#f1f7f3]">{error}</h1>
            <p className="text-sm text-[#93b09e]">جرّب ترجع للخريطة وتختار ملعب تاني.</p>
          </div>
        ) : (
          <>
            {imageUrl ? (
              <div className="relative h-52 rounded-2xl overflow-hidden border border-[#1f3d2b] bg-[#142a1d]">
                <img src={imageUrl} alt={pitch.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 start-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-[#07110b]/85 border border-[#1f3d2b] text-[#f1f7f3] text-xs font-bold">
                  <Star className="w-3.5 h-3.5 text-[#f4b63f] fill-[#f4b63f]" />
                  <span>{Number(pitch?.rating ?? 0).toFixed(1)}</span>
                </div>
                <div className="absolute top-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-[#142a1d]/95 border border-[#22422f] text-[#8fe0b0] text-xs font-bold">
                  <Users className="w-3.5 h-3.5 text-[#2fb867]" />
                  <span>{SIZE_LABELS[pitch?.pitchSize] ?? pitch?.pitchSize ?? 'متنوع'}</span>
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <h1 className="text-xl font-extrabold text-[#f1f7f3]">{pitch?.name}</h1>

              <div className="space-y-3 text-sm text-[#93b09e]">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#2fb867] shrink-0" />
                  <span>
                    {[pitch?.governorate, pitch?.district, pitch?.address].filter(Boolean).join(' — ')}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {pitch?.turfType ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[10px] bg-[#142a1d] text-[#8fe0b0] border border-[#22422f] text-xs font-semibold">
                      <Layers className="w-3.5 h-3.5 text-[#2fb867]" />
                      <span>{TURF_LABELS[pitch.turfType] ?? pitch.turfType}</span>
                    </span>
                  ) : null}
                  {formats.map((fmt) => (
                    <span
                      key={fmt}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[10px] bg-[#142a1d] text-[#8fe0b0] border border-[#22422f] text-xs font-semibold"
                    >
                      <Users className="w-3.5 h-3.5 text-[#2fb867]" />
                      <span>{SIZE_LABELS[fmt] ?? fmt}</span>
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#1f3d2b] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#93b09e]">سعر الساعة</span>
                    <p className="text-lg font-extrabold text-[#2fb867]">
                      {pitch?.priceFrom != null && pitch.priceFrom !== pitch.pricePerHour
                        ? `من ${pitch.priceFrom}`
                        : (pitch?.pricePerHour ?? 0)}{' '}
                      ج.م <span className="text-xs font-normal text-[#93b09e]">/ ساعة</span>
                    </p>
                  </div>

                  {pitch?.priceSamples?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                      {pitch.priceSamples.map((sample) => (
                        <span
                          key={sample.hour}
                          className="px-2 py-1 rounded-[8px] bg-[#142a1d] border border-[#22422f] text-[11px] font-semibold text-[#8fe0b0]"
                        >
                          {hourLabel(sample.hour)} · {sample.price} ج.م
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {pitch?.basePrice && pitch.basePrice !== pitch.priceFrom ? (
                    <p className="text-[11px] text-[#93b09e]">
                      السعر الأساسي {pitch.basePrice} ج.م — السعر النهائي بيختلف حسب الساعة وقواعد التسعير
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </>
        )}

        <Link
          to={pitch?.id ? `/slots?pitch=${encodeURIComponent(pitch.id)}` : '/slots'}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#2fb867] hover:bg-[#38cc75] text-[#06120a] text-sm font-bold transition"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>شوف المواعيد المتاحة واحجز</span>
        </Link>

        <Link
          to="/explore"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[10px] border border-[#22422f] text-[#8fe0b0] text-sm font-bold hover:bg-[#142a1d] transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى الخريطة</span>
        </Link>
      </div>
    </div>
  );
}

export default function ExploreRoutes() {
  return (
    <div dir="rtl" className="min-h-[calc(100vh-64px)] bg-[#07110b] text-[#f1f7f3]">
      <Routes>
        <Route index element={<SearchPage />} />
        <Route path="pitches/:id" element={<PitchDetails />} />
        <Route path="*" element={<Navigate to="/explore" replace />} />
      </Routes>
    </div>
  );
}
