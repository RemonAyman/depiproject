import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Navigation, Layers, Users } from 'lucide-react';
import { TURF_LABELS, SIZE_LABELS } from '../constants/searchOptions';

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'><rect width='640' height='360' fill='%230a2418'/><rect x='40' y='30' width='560' height='300' fill='none' stroke='%232fb867' stroke-width='4'/><circle cx='320' cy='180' r='55' fill='none' stroke='%232fb867' stroke-width='4'/><line x1='320' y1='30' x2='320' y2='330' stroke='%232fb867' stroke-width='4'/></svg>";

export function PitchCard({ pitch }) {
  const [imgError, setImgError] = useState(false);

  const pitchId = pitch?.id ?? '';
  const name = pitch?.name ?? 'ملعب كرة قدم';
  const governorate = pitch?.governorate ?? '';
  const district = pitch?.district ?? 'غير محدد';
  const locationLabel =
    governorate && district && governorate !== district
      ? `${governorate} — ${district}`
      : district || governorate;
  const slotsUrl = governorate
    ? `/slots?governorate=${encodeURIComponent(governorate)}`
    : '/slots';
  const distanceKm = pitch?.distanceKm;
  const rating = pitch?.rating ?? 0;
  const reviewsCount = pitch?.reviewsCount ?? 0;
  const turfLabel = TURF_LABELS[pitch?.turfType] ?? 'نجيل';
  const sizeLabel = SIZE_LABELS[pitch?.pitchSize] ?? pitch?.pitchSize ?? 'متنوع';
  const pricePerHour = pitch?.pricePerHour ?? 0;
  // السعر الحقيقي اللي اللاعب هيدفعه (بعد قواعد التسعير بتاعة صاحب الملعب)
  const priceFrom = pitch?.priceFrom ?? pricePerHour;
  const imageSrc = !imgError && pitch?.imageUrl ? pitch.imageUrl : FALLBACK_IMAGE;

  return (
    <article className="group bg-[#0e1e15] rounded-2xl border border-[#1f3d2b] overflow-hidden shadow-[var(--shadow)] hover:shadow-[var(--shadow-lg)] hover:border-[#2fb867]/70 transition flex flex-col">
      {/* Pitch Image */}
      <div className="relative h-48 bg-[#142a1d] overflow-hidden">
        <img
          src={imageSrc}
          alt={name}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />

        {/* Pitch Type / Size Badge at Top */}
        <div className="absolute top-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-[#142a1d]/95 backdrop-blur-xs border border-[#22422f] text-[#8fe0b0] text-xs font-bold shadow-[var(--shadow)]">
          <Users className="w-3.5 h-3.5 text-[#2fb867]" />
          <span>{sizeLabel}</span>
        </div>

        {/* Rating Badge */}
        <div className="absolute top-3 start-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-[#07110b]/85 backdrop-blur-xs border border-[#1f3d2b] text-[#f1f7f3] text-xs font-bold shadow-[var(--shadow)]">
          <Star className="w-3.5 h-3.5 text-[#f4b63f] fill-[#f4b63f]" />
          <span>{Number(rating).toFixed(1)}</span>
          {reviewsCount > 0 ? (
            <span className="text-[#93b09e] font-normal">({reviewsCount})</span>
          ) : null}
        </div>

        {/* Distance Badge */}
        {Number.isFinite(Number(distanceKm)) ? (
          <div className="absolute bottom-3 end-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-[#07110b]/85 backdrop-blur-xs border border-[#1f3d2b] text-[#f1f7f3] text-xs font-medium">
            <Navigation className="w-3 h-3 text-[#2fb867]" />
            <span>{distanceKm} كم</span>
          </div>
        ) : null}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div>
            <h3 className="text-base font-bold text-[#f1f7f3] line-clamp-1">
              {name}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#93b09e]">
              <MapPin className="w-3.5 h-3.5 text-[#2fb867] shrink-0" />
              <span className="line-clamp-1">{locationLabel}</span>
            </p>
          </div>

          {/* Specs & Rating/Price Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-[#142a1d] text-[#8fe0b0] border border-[#22422f] text-xs font-medium">
              <Layers className="w-3.5 h-3.5 text-[#2fb867]" />
              <span>{turfLabel}</span>
            </span>

            <div className="text-end">
              <span className="text-lg font-extrabold text-[#2fb867]">
                {priceFrom !== pricePerHour ? 'من ' : ''}
                {priceFrom} ج.م
              </span>
              <span className="text-xs text-[#93b09e]"> / ساعة</span>
            </div>
          </div>
        </div>

        {/* Footer: Two Action Buttons */}
        <div className="pt-3 border-t border-[#1f3d2b] grid grid-cols-2 gap-2.5">
          <Link
            to={`/explore/pitches/${pitchId}`}
            className="inline-flex items-center justify-center px-2.5 py-2 rounded-[10px] border border-[#22422f] hover:border-[#2fb867] bg-transparent hover:bg-[#142a1d] text-[#f1f7f3] text-xs sm:text-sm font-semibold whitespace-nowrap transition"
          >
            عرض التفاصيل
          </Link>

          <Link
            to={slotsUrl}
            className="inline-flex items-center justify-center px-2.5 py-2 rounded-[10px] bg-[#2fb867] hover:bg-[#38cc75] text-[#06120a] text-xs sm:text-sm font-bold whitespace-nowrap transition"
          >
            احجز ميعاد
          </Link>
        </div>
      </div>
    </article>
  );
}
