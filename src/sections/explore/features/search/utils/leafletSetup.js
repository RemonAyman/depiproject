import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let isConfigured = false;

export function configureLeafletDefaultIcons() {
  if (isConfigured) return;

  delete L.Icon.Default.prototype._getIconUrl;

  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
  });

  isConfigured = true;
}

export function createPriceMarkerIcon(price, isSelected = false) {
  const safePrice = Number.isFinite(Number(price)) ? Number(price) : 0;
  const background = isSelected ? '#2fb867' : '#0e1e15';
  const textColor = isSelected ? '#06120a' : '#f1f7f3';
  const borderColor = isSelected ? '#38cc75' : '#1f3d2b';
  const shadow = isSelected
    ? '0 14px 40px rgba(0, 0, 0, 0.5)'
    : '0 6px 24px rgba(0, 0, 0, 0.35)';

  return L.divIcon({
    className: 'custom-pitch-price-marker',
    html: `<div dir="rtl" style="
      background:${background};
      color:${textColor};
      border:2px solid ${borderColor};
      border-radius:10px;
      padding:4px 10px;
      font-family:'Tajawal','Segoe UI',Tahoma,sans-serif;
      font-weight:700;
      font-size:12px;
      line-height:1.2;
      white-space:nowrap;
      box-shadow:${shadow};
      display:inline-flex;
      align-items:center;
      justify-content:center;
      cursor:pointer;
      transition:transform 0.15s ease;
    ">${safePrice} ج.م</div>`,
    iconSize: [86, 32],
    iconAnchor: [43, 32],
    popupAnchor: [0, -32],
  });
}
