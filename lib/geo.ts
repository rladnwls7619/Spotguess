export type LatLng = { lat: number; lng: number };

const EARTH_RADIUS_KM = 6371;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** 두 좌표 사이의 대권 거리(km) */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * 고수 모드 배점: 1,000점 만점, 거리에 따라 감쇠.
 * 0.15km 이내는 만점, 600km에서 약 370점, 3,000km 이상은 0점에 가깝다.
 */
export function scoreFromDistance(km: number): number {
  if (km <= 0.15) return 1000;
  return Math.max(0, Math.round(1000 * Math.exp(-km / 600)));
}

/** 라이트 모드(4지선다) 배점 */
export const LIGHT_MODE_POINTS = 100;

export function formatDistance(km: number, lang: "ko" | "en"): string {
  if (km < 1) {
    const m = Math.round(km * 1000);
    return lang === "ko" ? `${m}m` : `${m} m`;
  }
  const value = km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString();
  return `${value} km`;
}

/**
 * 체험용 지도 좌표(0~100 %)를 거리로 환산한다.
 * 지도 전체 폭을 약 2,000km로 보고, 세로는 화면 비율(0.62)을 반영한다.
 */
export function mapPercentToKm(
  a: { x: number; y: number },
  b: { x: number; y: number }
): number {
  const KM_PER_PERCENT_X = 20;
  const ASPECT = 0.62;
  const dx = (a.x - b.x) * KM_PER_PERCENT_X;
  const dy = (a.y - b.y) * KM_PER_PERCENT_X * ASPECT;
  return Math.sqrt(dx * dx + dy * dy);
}
