/**
 * 접속자 위치 힌트.
 *
 * 첫 방문에 브라우저 GPS 권한 팝업을 띄우지 않기 위해, 서버(Vercel)가 요청 헤더로
 * 알려 주는 IP 기반 국가·도시·좌표를 기본 지도 중심으로 쓴다.
 *  - x-vercel-ip-country        : ISO 국가 코드 (예: KR)
 *  - x-vercel-ip-city           : 도시 이름 (percent-encoding)
 *  - x-vercel-ip-latitude/longitude : 접속 지점의 대략 좌표
 * 값이 없으면(로컬 개발 등) 서울을 기본값으로 쓴다.
 */

export type GeoHint = {
  lat: number;
  lng: number;
  /** ISO 3166-1 alpha-2 (예: KR) */
  country: string | null;
  /** 도시 이름 (이미 디코딩된 문자열) */
  city: string | null;
  /** ip = 접속 헤더 기반, default = 헤더 없음 → 서울 기본값 */
  source: "ip" | "default";
};

export const SEOUL_CENTER = { lat: 37.5665, lng: 126.978 };

export const DEFAULT_GEO_HINT: GeoHint = {
  ...SEOUL_CENTER,
  country: "KR",
  city: "Seoul",
  source: "default",
};

/** 위도/경도가 모두 없을 때만 쓰는 국가별 대략 중심 (지도 시작점 용도) */
const COUNTRY_CENTERS: Record<string, { lat: number; lng: number }> = {
  KR: { lat: 37.5665, lng: 126.978 },
  JP: { lat: 35.6812, lng: 139.7671 },
  CN: { lat: 39.9042, lng: 116.4074 },
  TW: { lat: 25.033, lng: 121.5654 },
  HK: { lat: 22.3193, lng: 114.1694 },
  SG: { lat: 1.3521, lng: 103.8198 },
  TH: { lat: 13.7563, lng: 100.5018 },
  VN: { lat: 21.0278, lng: 105.8342 },
  US: { lat: 40.7128, lng: -74.006 },
  CA: { lat: 43.6532, lng: -79.3832 },
  GB: { lat: 51.5072, lng: -0.1276 },
  FR: { lat: 48.8566, lng: 2.3522 },
  DE: { lat: 52.52, lng: 13.405 },
  ES: { lat: 40.4168, lng: -3.7038 },
  IT: { lat: 41.9028, lng: 12.4964 },
  AU: { lat: -33.8688, lng: 151.2093 },
  IN: { lat: 19.076, lng: 72.8777 },
  BR: { lat: -23.5505, lng: -46.6333 },
};

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function validPoint(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

type HeaderReader = { get(name: string): string | null };

/** Vercel 요청 헤더에서 접속자 위치 힌트를 만든다. 헤더가 없으면 서울 기본값. */
export function parseGeoHint(headers: HeaderReader): GeoHint {
  const country = (headers.get("x-vercel-ip-country") ?? "").trim().toUpperCase() || null;
  const rawCity = headers.get("x-vercel-ip-city");
  const city = rawCity ? safeDecode(rawCity).trim() || null : null;

  const rawLat = headers.get("x-vercel-ip-latitude");
  const rawLng = headers.get("x-vercel-ip-longitude");
  const lat = rawLat && rawLat.trim() ? Number(rawLat) : Number.NaN;
  const lng = rawLng && rawLng.trim() ? Number(rawLng) : Number.NaN;

  if (validPoint(lat, lng)) {
    return { lat, lng, country, city, source: "ip" };
  }

  const countryCenter = country ? COUNTRY_CENTERS[country] : undefined;
  if (countryCenter) {
    // 좌표가 없어 도시를 특정할 수 없으므로 도시 이름은 비워 둔다 (국가 중심만 사용).
    return {
      lat: countryCenter.lat,
      lng: countryCenter.lng,
      country,
      city: null,
      source: "ip",
    };
  }

  return { ...DEFAULT_GEO_HINT, country: country ?? DEFAULT_GEO_HINT.country };
}
