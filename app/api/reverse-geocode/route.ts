import { NextResponse } from "next/server";

/**
 * 무료 OpenStreetMap Nominatim 역지오코딩 프록시.
 * - 브라우저 대신 서버에서 호출해 User-Agent 를 명확히 밝힌다 (Nominatim 이용 정책).
 * - Nominatim 은 초당 1회 이하만 허용하므로 요청을 줄 세워 간격을 지킨다.
 * - 같은 좌표(약 100m 격자)는 24시간 캐시해 반복 핀 이동에도 호출을 아낀다.
 * - 실패하면 200 + ok:false 로 조용히 돌려주고, 화면에서는 직접 입력할 수 있다.
 */

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/reverse";
const USER_AGENT = "SpotGuess/0.1 (+https://github.com/rladnwls7619/Spotguess)";
const MIN_INTERVAL_MS = 1100;
const REQUEST_TIMEOUT_MS = 6000;
const CACHE_TTL_MS = 1000 * 60 * 60 * 24;
const CACHE_LIMIT = 500;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NominatimPlace = {
  name?: string;
  display_name?: string;
  category?: string;
  addresstype?: string;
  namedetails?: Record<string, string>;
  address?: Record<string, string>;
};

type PlaceLabel = { ko: string; en: string };

type PlaceKeys = { primaryKey: string; secondaryKey: string | null };

const cache = new Map<string, { at: number; value: PlaceLabel | null }>();

let lastRequestAt = 0;
let queue: Promise<unknown> = Promise.resolve();

/** Nominatim 호출을 1초 간격으로 줄 세운다 */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = MIN_INTERVAL_MS - (Date.now() - lastRequestAt);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastRequestAt = Date.now();
    return task();
  });
  queue = run.catch(() => undefined);
  return run;
}

async function fetchReverse(lat: number, lng: number, lang: "ko" | "en"): Promise<NominatimPlace | null> {
  return enqueue(async () => {
    try {
      const url = new URL(NOMINATIM_URL);
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("lat", lat.toFixed(6));
      url.searchParams.set("lon", lng.toFixed(6));
      url.searchParams.set("zoom", "16");
      url.searchParams.set("addressdetails", "1");
      url.searchParams.set("namedetails", "1");
      url.searchParams.set("accept-language", lang);

      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        cache: "no-store",
      });
      if (!response.ok) return null;
      return (await response.json()) as NominatimPlace;
    } catch {
      return null;
    }
  });
}

const POI_CATEGORIES = new Set([
  "tourism",
  "amenity",
  "leisure",
  "historic",
  "building",
  "shop",
  "natural",
  "man_made",
]);

const AREA_KEYS = ["quarter", "suburb", "neighbourhood", "village", "hamlet", "town", "city_district"];
const SECONDARY_KEYS = ["borough", "city_district", "city", "town", "county", "state"];
const CITY_KEYS = ["city", "county", "state"];

function firstKey(address: Record<string, string>, keys: string[]): string | null {
  for (const key of keys) {
    if ((address[key] ?? "").trim()) return key;
  }
  return null;
}

/**
 * 이름을 만들 주소 필드를 먼저 고른다.
 * 한 번 고른 필드는 한국어/영어 응답에서 똑같이 써서 두 언어의 구조가 어긋나지 않게 한다.
 */
function chooseKeys(place: NominatimPlace): PlaceKeys {
  const address = place.address ?? {};
  const ownName = (place.namedetails?.["name:ko"] || place.name || "").trim();

  if (place.category && POI_CATEGORIES.has(place.category) && ownName && ownName.length <= 30) {
    return { primaryKey: "poi", secondaryKey: firstKey(address, SECONDARY_KEYS) };
  }

  const areaKey = firstKey(address, AREA_KEYS);
  if (areaKey) return { primaryKey: areaKey, secondaryKey: firstKey(address, SECONDARY_KEYS) };

  const cityKey = firstKey(address, CITY_KEYS) ?? firstKey(address, ["country"]);
  return { primaryKey: cityKey ?? "country", secondaryKey: null };
}

function valueOf(place: NominatimPlace | null, key: string | null, lang: "ko" | "en"): string {
  if (!place || !key) return "";
  if (key === "poi") {
    const details = place.namedetails ?? {};
    const value = lang === "ko" ? details["name:ko"] || place.name : details["name:en"] || place.name;
    return (value ?? "").trim();
  }
  return (place.address?.[key] ?? "").trim();
}

/** "삼성동, 강남구" / "Alfama, Lisbon" 처럼 두 조각을 겹치지 않게 붙인다 */
function composeLabel(primary: string, secondary: string): string {
  const p = primary.trim();
  const s = secondary.trim();
  if (!p) return s;
  if (!s) return p;
  if (p === s) return p;

  // "Shibuya 2" + "Shibuya" → "Shibuya" (끝에 붙은 번지수만 다른 경우)
  const numbered = p.match(/^(.*?)[\s-]*\d+$/);
  if (numbered && numbered[1].trim().toLowerCase() === s.toLowerCase()) return s;

  if (p.includes(s)) return p;
  return `${p}, ${s}`;
}

function remember(key: string, value: PlaceLabel | null) {
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { at: Date.now(), value });
}

const EMPTY = { ok: false as const, ko: "", en: "" };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return NextResponse.json({ ...EMPTY, error: "bad_coordinates" }, { status: 400 });
  }

  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return NextResponse.json(cached.value ? { ok: true, ...cached.value } : EMPTY);
  }

  const koPlace = await fetchReverse(lat, lng, "ko");
  const enPlace = await fetchReverse(lat, lng, "en");

  const reference = koPlace ?? enPlace;
  if (!reference) {
    remember(key, null);
    return NextResponse.json(EMPTY);
  }

  const { primaryKey, secondaryKey } = chooseKeys(reference);

  const ko = composeLabel(
    valueOf(koPlace, primaryKey, "ko") || valueOf(enPlace, primaryKey, "ko"),
    valueOf(koPlace, secondaryKey, "ko")
  );
  const en =
    composeLabel(
      valueOf(enPlace, primaryKey, "en") || valueOf(koPlace, primaryKey, "en"),
      valueOf(enPlace, secondaryKey, "en") || valueOf(koPlace, secondaryKey, "en")
    ) || ko;

  if (!ko) {
    remember(key, null);
    return NextResponse.json(EMPTY);
  }

  remember(key, { ko, en });
  return NextResponse.json({ ok: true, ko, en });
}
