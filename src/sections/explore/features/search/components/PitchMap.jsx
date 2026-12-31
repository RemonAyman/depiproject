import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Star, Navigation } from 'lucide-react';
import {
  configureLeafletDefaultIcons,
  createPriceMarkerIcon,
} from '../utils/leafletSetup';
import {
  DEFAULT_MAP_CENTER,
  TURF_LABELS,
  SIZE_LABELS,
} from '../constants/searchOptions';

configureLeafletDefaultIcons();

function MapBoundsController({ pitches }) {
  const map = useMap();

  useEffect(() => {
    const validCoords = pitches
      .map((pitch) => [pitch?.coordinates?.lat, pitch?.coordinates?.lng])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));

    if (validCoords.length === 0) {
      map.setView(DEFAULT_MAP_CENTER, 11);
      return;
    }

    if (validCoords.length === 1) {
      map.setView(validCoords[0], 14);
      return;
    }

    const bounds = L.latLngBounds(validCoords);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [map, pitches]);

  return null;
}

export function PitchMap({ pitches = [] }) {
  const [selectedPitchId, setSelectedPitchId] = useState(null);

  const mappablePitches = useMemo(
    () =>
      pitches.filter(
        (pitch) =>
          Number.isFinite(pitch?.coordinates?.lat) &&
          Number.isFinite(pitch?.coordinates?.lng)
      ),
    [pitches]
  );

  return (
    <div
      data-testid="pitch-map-container"
      className="relative h-[500px] md:h-[580px] w-full rounded-2xl overflow-hidden border border-[#1f3d2b] shadow-[var(--shadow-lg)] z-0 bg-[#142a1d]"
    >
      <MapContainer
        center={DEFAULT_MAP_CENTER}
        zoom={11}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBoundsController pitches={mappablePitches} />

        {mappablePitches.map((pitch) => {
          const isSelected = selectedPitchId === pitch.id;
          const icon = createPriceMarkerIcon(pitch?.pricePerHour, isSelected);
          const turfLabel = TURF_LABELS[pitch?.turfType] ?? 'نجيل';
          const sizeLabel = SIZE_LABELS[pitch?.pitchSize] ?? pitch?.pitchSize ?? '';

          return (
            <Marker
              key={pitch.id}
              position={[pitch.coordinates.lat, pitch.coordinates.lng]}
              icon={icon}
              eventHandlers={{
                click: () => setSelectedPitchId(pitch.id),
              }}
            >
              <Popup minWidth={230} maxWidth={270}>
                <div dir="rtl" className="text-right space-y-2 py-1">
                  <h3 className="font-bold text-sm text-[#f1f7f3]">
                    {pitch?.name}
                  </h3>

                  <div className="flex items-center justify-between text-xs text-[#93b09e]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2fb867]" />
                      {pitch?.governorate && pitch?.district && pitch.governorate !== pitch.district
                        ? `${pitch.governorate} — ${pitch.district}`
                        : pitch?.district || pitch?.governorate}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#f1f7f3]">
                      <Star className="w-3.5 h-3.5 text-[#f4b63f] fill-[#f4b63f]" />
                      {Number(pitch?.rating ?? 0).toFixed(1)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="px-2 py-0.5 rounded-[10px] bg-[#142a1d] text-[#8fe0b0] border border-[#22422f] font-medium">
                      {turfLabel}
                    </span>
                    {sizeLabel ? (
                      <span className="px-2 py-0.5 rounded-[10px] bg-[#142a1d] text-[#8fe0b0] border border-[#22422f] font-medium">
                        {sizeLabel}
                      </span>
                    ) : null}
                    {Number.isFinite(Number(pitch?.distanceKm)) ? (
                      <span className="inline-flex items-center gap-0.5 text-[#93b09e]">
                        <Navigation className="w-3 h-3 text-[#2fb867]" />
                        {pitch.distanceKm} كم
                      </span>
                    ) : null}
                  </div>

                  <div className="pt-2 border-t border-[#1f3d2b] flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-[#2fb867]">
                      {pitch?.pricePerHour ?? 0} ج.م/ساعة
                    </span>
                    <Link
                      to={
                        pitch?.governorate
                          ? `/slots?governorate=${encodeURIComponent(pitch.governorate)}`
                          : '/slots'
                      }
                      className="px-3 py-1.5 rounded-[10px] bg-[#2fb867] hover:bg-[#38cc75] text-[#06120a] text-xs font-bold transition no-underline"
                    >
                      احجز ميعاد
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
