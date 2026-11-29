import { haversineKm } from "./geo";

/**
 * 4지선다 자동 생성용 지명 풀.
 * 외부 API 없이 브라우저에서 바로 돌아가도록 한/영 이름 + 좌표를 손으로 채워 둔다.
 * 좌표는 지명 소재지의 대략적인 중심이며, 권역 판단과 "너무 가까운 오답" 제외에만 쓴다.
 */
export type PlaceRegion = "kr" | "global";

export type PlaceEntry = {
  ko: string;
  en: string;
  lat: number;
  lng: number;
  region: PlaceRegion;
};

type PlaceSeed = [ko: string, en: string, lat: number, lng: number];

const KR_PLACES: PlaceSeed[] = [
  // 서울 · 수도권
  ["강남역", "Gangnam Station", 37.4979, 127.0276],
  ["코엑스", "COEX", 37.5115, 127.0595],
  ["홍대입구", "Hongdae", 37.5573, 126.9245],
  ["성수동", "Seongsu-dong", 37.5445, 127.0557],
  ["명동", "Myeongdong", 37.5636, 126.985],
  ["여의도", "Yeouido", 37.5219, 126.9245],
  ["잠실", "Jamsil", 37.5133, 127.1001],
  ["경복궁", "Gyeongbokgung Palace", 37.5796, 126.977],
  ["북촌한옥마을", "Bukchon Hanok Village", 37.5826, 126.983],
  ["남산서울타워", "N Seoul Tower", 37.5512, 126.9882],
  ["이태원", "Itaewon", 37.5345, 126.9946],
  ["광화문광장", "Gwanghwamun Square", 37.572, 126.9769],
  ["반포한강공원", "Banpo Hangang Park", 37.51, 126.995],
  ["동대문디자인플라자", "Dongdaemun Design Plaza", 37.5665, 127.0094],
  ["신촌", "Sinchon", 37.5551, 126.9368],
  ["건대입구", "Konkuk University", 37.5403, 127.0695],
  ["노원역", "Nowon Station", 37.6556, 127.0614],
  ["서울숲", "Seoul Forest", 37.5444, 127.0374],
  ["광장시장", "Gwangjang Market", 37.57, 126.999],
  ["롯데월드타워", "Lotte World Tower", 37.5125, 127.1025],
  ["한남동", "Hannam-dong", 37.5345, 127.001],
  ["망원동", "Mangwon-dong", 37.556, 126.901],
  ["연남동", "Yeonnam-dong", 37.562, 126.925],
  ["익선동", "Ikseon-dong", 37.5745, 126.99],
  ["청계천", "Cheonggyecheon", 37.569, 126.9785],
  ["국립중앙박물관", "National Museum of Korea", 37.524, 126.98],
  ["수원화성", "Suwon Hwaseong Fortress", 37.2872, 127.0114],
  ["인천차이나타운", "Incheon Chinatown", 37.475, 126.617],
  ["월미도", "Wolmido", 37.4736, 126.5967],
  ["송도", "Songdo", 37.3825, 126.6569],
  ["부천상동", "Sang-dong, Bucheon", 37.5035, 126.762],
  ["부천역곡역", "Yeokgok Station, Bucheon", 37.4856, 126.811],
  ["분당정자동", "Jeongja-dong, Bundang", 37.367, 127.108],
  ["판교", "Pangyo", 37.3947, 127.1112],
  ["일산호수공원", "Ilsan Lake Park", 37.658, 126.769],
  ["에버랜드", "Everland", 37.294, 127.2025],

  // 부산 · 경상
  ["해운대해수욕장", "Haeundae Beach", 35.1587, 129.1604],
  ["광안리해수욕장", "Gwangalli Beach", 35.1532, 129.1186],
  ["감천문화마을", "Gamcheon Culture Village", 35.0975, 129.0106],
  ["태종대", "Taejongdae", 35.051, 129.087],
  ["서면", "Seomyeon", 35.1575, 129.0596],
  ["송정해수욕장", "Songjeong Beach", 35.178, 129.2],
  ["불국사", "Bulguksa", 35.79, 129.332],
  ["첨성대", "Cheomseongdae", 35.834, 129.219],
  ["황리단길", "Hwangnidan-gil", 35.836, 129.211],
  ["동성로", "Dongseong-ro", 35.869, 128.595],
  ["앞산전망대", "Apsan Observatory", 35.827, 128.572],
  ["수성못", "Suseong Pond", 35.828, 128.617],
  ["태화강", "Taehwagang", 35.548, 129.31],
  ["호미곶", "Homigot", 36.076, 129.568],
  ["안동하회마을", "Hahoe Village", 36.539, 128.518],
  ["동피랑", "Dongpirang", 34.845, 128.42],
  ["외도", "Oedo Island", 34.88, 128.62],

  // 제주
  ["성산일출봉", "Seongsan Ilchulbong", 33.4586, 126.9425],
  ["협재해변", "Hyeopjae Beach", 33.394, 126.239],
  ["한라산", "Hallasan", 33.3617, 126.5292],
  ["애월", "Aewol", 33.463, 126.332],
  ["우도", "Udo Island", 33.506, 126.953],
  ["중문색달해변", "Jungmun Beach", 33.246, 126.413],

  // 강원 · 충청 · 전라
  ["경포대", "Gyeongpo Beach", 37.795, 128.896],
  ["안목해변", "Anmok Beach", 37.7712, 128.947],
  ["설악산", "Seoraksan", 38.119, 128.465],
  ["남이섬", "Nami Island", 37.791, 127.525],
  ["전주한옥마을", "Jeonju Hanok Village", 35.815, 127.153],
  ["성심당", "Sungsimdang", 36.3275, 127.4273],
  ["대전엑스포과학공원", "Daejeon Expo Park", 36.376, 127.395],
  ["무심천", "Musimcheon", 36.63, 127.49],
  ["독립기념관", "Independence Hall", 36.783, 127.225],
  ["안면도", "Anmyeondo", 36.51, 126.33],
  ["5·18민주광장", "May 18 Democracy Plaza", 35.15, 126.915],
  ["돌산대교", "Dolsan Bridge", 34.74, 127.75],
  ["순천만습지", "Suncheon Bay Wetland", 34.885, 127.497],
  ["유달산", "Yudalsan", 34.79, 126.37],
];

const GLOBAL_PLACES: PlaceSeed[] = [
  // 일본
  ["도쿄", "Tokyo", 35.6812, 139.7671],
  ["시부야", "Shibuya", 35.6595, 139.7005],
  ["아사쿠사", "Asakusa", 35.7148, 139.7967],
  ["신주쿠", "Shinjuku", 35.6938, 139.7034],
  ["도톤보리", "Dotonbori", 34.6687, 135.5013],
  ["오사카성", "Osaka Castle", 34.6873, 135.5262],
  ["기온", "Gion", 35.0037, 135.7788],
  ["후시미이나리", "Fushimi Inari Shrine", 34.9671, 135.7727],
  ["아라시야마", "Arashiyama", 35.0094, 135.6668],
  ["금각사", "Kinkaku-ji", 35.0394, 135.7292],
  ["하카타", "Hakata", 33.5904, 130.4017],
  ["삿포로", "Sapporo", 43.0618, 141.3545],
  ["나고야", "Nagoya", 35.1815, 136.9066],
  ["미나토미라이", "Minato Mirai", 35.457, 139.638],
  ["나하", "Naha", 26.2124, 127.6809],

  // 동남아 · 대만 · 홍콩
  ["왓아룬", "Wat Arun", 13.7437, 100.4889],
  ["카오산로드", "Khao San Road", 13.759, 100.497],
  ["치앙마이", "Chiang Mai", 18.7883, 98.9853],
  ["파통비치", "Patong Beach", 7.8965, 98.2966],
  ["마리나베이", "Marina Bay", 1.2834, 103.8607],
  ["싱가포르차이나타운", "Chinatown, Singapore", 1.2839, 103.8439],
  ["타이베이101", "Taipei 101", 25.0339, 121.5645],
  ["시먼딩", "Ximending", 25.0421, 121.507],
  ["지우펀", "Jiufen", 25.1096, 121.8445],
  ["침사추이", "Tsim Sha Tsui", 22.2988, 114.1722],
  ["몽콕", "Mong Kok", 22.3193, 114.1694],
  ["세나도광장", "Senado Square", 22.1936, 113.5393],
  ["호안끼엠호수", "Hoan Kiem Lake", 21.0285, 105.8524],
  ["벤탄시장", "Ben Thanh Market", 10.7725, 106.698],
  ["미케비치", "My Khe Beach", 16.0544, 108.2477],
  ["우붓", "Ubud", -8.5069, 115.2625],
  ["페트로나스타워", "Petronas Towers", 3.1578, 101.7117],

  // 유럽
  ["타워브리지", "Tower Bridge", 51.5055, -0.0754],
  ["빅벤", "Big Ben", 51.5007, -0.1246],
  ["캠든타운", "Camden Town", 51.539, -0.1426],
  ["에펠탑", "Eiffel Tower", 48.8584, 2.2945],
  ["몽마르트르", "Montmartre", 48.8867, 2.3431],
  ["루브르박물관", "Louvre Museum", 48.8606, 2.3376],
  ["콜로세움", "Colosseum", 41.8902, 12.4922],
  ["트라스테베레", "Trastevere", 41.889, 12.469],
  ["베네치아", "Venice", 45.4408, 12.3155],
  ["피렌체두오모", "Florence Duomo", 43.7731, 11.256],
  ["밀라노두오모", "Milan Duomo", 45.4642, 9.19],
  ["알파마", "Alfama", 38.7114, -9.13],
  ["벨렝", "Belem", 38.697, -9.206],
  ["히베이라", "Ribeira", 41.1408, -8.613],
  ["사그라다파밀리아", "Sagrada Familia", 41.4036, 2.1744],
  ["고딕지구", "Gothic Quarter", 41.3839, 2.1762],
  ["마요르광장", "Plaza Mayor", 40.4155, -3.7074],
  ["스페인광장", "Plaza de Espana", 37.3772, -5.987],
  ["운하지구", "Canal Ring", 52.3676, 4.9041],
  ["브란덴부르크문", "Brandenburg Gate", 52.5163, 13.3777],
  ["마리엔광장", "Marienplatz", 48.1374, 11.5755],
  ["구시가지광장", "Old Town Square", 50.0875, 14.4213],
  ["쇤브룬궁", "Schonbrunn Palace", 48.1858, 16.3122],
  ["국회의사당", "Hungarian Parliament", 47.5072, 19.0453],
  ["아야소피아", "Hagia Sophia", 41.0086, 28.9802],
  ["이아", "Oia", 36.4618, 25.3753],
  ["스톡홀름구시가지", "Gamla Stan", 59.3251, 18.071],
  ["뉘하운", "Nyhavn", 55.6797, 12.591],
  ["오슬로오페라하우스", "Oslo Opera House", 59.9075, 10.7533],
  ["헬싱키대성당", "Helsinki Cathedral", 60.1704, 24.9522],
  ["인터라켄", "Interlaken", 46.6863, 7.8632],
  ["잘츠부르크", "Salzburg", 47.8095, 13.055],
  ["브뤼헤", "Bruges", 51.2093, 3.2247],
  ["템플바", "Temple Bar", 53.3453, -6.263],
  ["로열마일", "Royal Mile", 55.95, -3.188],
  ["레이캬비크", "Reykjavik", 64.1466, -21.9426],
  ["붉은광장", "Red Square", 55.7539, 37.6208],
  ["에르미타주박물관", "Hermitage Museum", 59.9398, 30.3146],

  // 미주
  ["타임스퀘어", "Times Square", 40.758, -73.9855],
  ["센트럴파크", "Central Park", 40.7829, -73.9654],
  ["브루클린브리지", "Brooklyn Bridge", 40.7061, -73.9969],
  ["금문교", "Golden Gate Bridge", 37.8199, -122.4783],
  ["피어39", "Pier 39", 37.8087, -122.4098],
  ["산타모니카", "Santa Monica Pier", 34.01, -118.496],
  ["라스베이거스스트립", "Las Vegas Strip", 36.1147, -115.1728],
  ["밀레니엄파크", "Millennium Park", 41.8827, -87.6226],
  ["스페이스니들", "Space Needle", 47.6205, -122.3493],
  ["와이키키", "Waikiki Beach", 21.2793, -157.8292],
  ["링컨기념관", "Lincoln Memorial", 38.8893, -77.0502],
  ["사우스비치", "South Beach", 25.7826, -80.1341],
  ["칸쿤", "Cancun", 21.1619, -86.8515],
  ["올드하바나", "Old Havana", 23.1367, -82.3589],
  ["코파카바나", "Copacabana", -22.9711, -43.1822],
  ["라보카", "La Boca", -34.6345, -58.3631],
  ["소칼로", "Zocalo", 19.4326, -99.1332],
  ["CN타워", "CN Tower", 43.6426, -79.3871],
  ["스탠리파크", "Stanley Park", 49.3017, -123.1417],

  // 오세아니아 · 아프리카 · 중동 · 아시아
  ["시드니오페라하우스", "Sydney Opera House", -33.8568, 151.2153],
  ["본다이비치", "Bondi Beach", -33.8908, 151.2743],
  ["멜버른", "Melbourne", -37.8136, 144.9631],
  ["스카이타워", "Sky Tower", -36.8485, 174.7633],
  ["부르즈할리파", "Burj Khalifa", 25.1972, 55.2744],
  ["기자피라미드", "Pyramids of Giza", 29.9792, 31.1342],
  ["제마엘프나", "Jemaa el-Fnaa", 31.6258, -7.9891],
  ["테이블마운틴", "Table Mountain", -33.9628, 18.4098],
  ["만리장성", "Great Wall of China", 40.3587, 116.02],
  ["자금성", "Forbidden City", 39.9163, 116.3972],
  ["와이탄", "The Bund", 31.2397, 121.49],
  ["병마용", "Terracotta Army", 34.3841, 109.2785],
  ["인디아게이트", "India Gate", 28.6129, 77.2295],
  ["하와마할", "Hawa Mahal", 26.9239, 75.8267],
  ["타지마할", "Taj Mahal", 27.1751, 78.0421],
];

export const placePool: PlaceEntry[] = [
  ...KR_PLACES.map(([ko, en, lat, lng]): PlaceEntry => ({ ko, en, lat, lng, region: "kr" })),
  ...GLOBAL_PLACES.map(([ko, en, lat, lng]): PlaceEntry => ({ ko, en, lat, lng, region: "global" })),
];

/** 한국 권역(위도 33~39, 경도 124~132) 판별 */
export function isKoreaCoord(lat: number, lng: number): boolean {
  return lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132;
}

const KO_SUFFIX = /(특별자치시|특별자치도|특별시|광역시|시|군|구|동|읍|면|역|리)$/;

function normalizeName(text: string): string {
  return text
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^0-9a-z가-힣]/g, "");
}

function hasHangul(text: string): boolean {
  return /[가-힣]/.test(text);
}

/**
 * 이름 유사/포함 판정. "강남역" 과 "강남", "부산" 과 "해운대해수욕장"? 은 다르다.
 * 같은 곳을 가리키는 이름(포함 관계)만 중복으로 본다.
 */
export function isSimilarName(a: string, b: string): boolean {
  const x = normalizeName(a);
  const y = normalizeName(b);
  if (!x || !y) return false;
  if (x === y) return true;

  const minLen = (text: string) => (hasHangul(text) ? 2 : 3);
  if (x.length >= minLen(x) && y.includes(x)) return true;
  if (y.length >= minLen(y) && x.includes(y)) return true;

  // 한글 행정 접미사만 제거하고 한 번 더 비교한다 (강남역 ↔ 강남, 부천시 ↔ 부천)
  if (hasHangul(x) && hasHangul(y)) {
    const cx = x.replace(KO_SUFFIX, "");
    const cy = y.replace(KO_SUFFIX, "");
    if (cx.length >= 2 && cy.length >= 2) {
      if (cx === cy) return true;
      if (cy.includes(cx)) return true;
      if (cx.includes(cy)) return true;
    }
  }
  return false;
}

function shuffled<T>(list: T[], random: () => number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type GeneratedChoices = {
  choices: { ko: string; en: string }[];
  /** 정답이 놓인 위치 (0~3) */
  answerIndex: number;
};

type GenerateOptions = {
  lat?: number | null;
  lng?: number | null;
  random?: () => number;
  /** 정답과 이 거리(km) 안에 있는 후보는 "같은 곳"으로 보고 뺀다 */
  minDistanceKm?: number;
};

/**
 * 정답 이름과 좌표로 4지선다를 만든다.
 * - 정답과 이름이 겹치는 후보는 제외 (강남역 / 강남)
 * - 좌표가 한국 권역이면 한국 풀, 해외면 해외 풀에서 오답 3개
 * - 정답 + 오답 3개를 무작위 순서로 섞어 answerIndex 를 돌려준다
 */
export function generateRandomChoices(
  answerKo: string,
  answerEn: string,
  lat?: number | null,
  lng?: number | null,
  options: GenerateOptions = {}
): GeneratedChoices {
  const random = options.random ?? Math.random;
  const minDistanceKm = options.minDistanceKm ?? 1.5;

  const ko = (answerKo || "").trim();
  const en = (answerEn || "").trim() || ko;

  const hasCoords =
    typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng);

  const region: PlaceRegion = hasCoords
    ? isKoreaCoord(lat as number, lng as number)
      ? "kr"
      : "global"
    : hasHangul(ko)
      ? "kr"
      : "global";

  const primary = placePool.filter((place) => place.region === region);
  const secondary = placePool.filter((place) => place.region !== region);

  const usable = (pool: PlaceEntry[], checkDistance: boolean) =>
    pool.filter((place) => {
      if (isSimilarName(place.ko, ko) || isSimilarName(place.en, en)) return false;
      if (isSimilarName(place.ko, en) || isSimilarName(place.en, ko)) return false;
      if (checkDistance && hasCoords) {
        const km = haversineKm(
          { lat: lat as number, lng: lng as number },
          { lat: place.lat, lng: place.lng }
        );
        if (km < minDistanceKm) return false;
      }
      return true;
    });

  let candidates = usable(primary, true);
  if (candidates.length < 3) candidates = usable(primary, false);
  if (candidates.length < 3) candidates = [...candidates, ...usable(secondary, true)];
  if (candidates.length < 3) candidates = placePool;

  const picked: PlaceEntry[] = [];
  const shuffledCandidates = shuffled(candidates, random);
  for (const candidate of shuffledCandidates) {
    if (picked.length >= 3) break;
    if (picked.some((entry) => entry.ko === candidate.ko)) continue;
    picked.push(candidate);
  }

  const distractorChoices = picked.map((place) => ({
    ko: place.ko,
    en: place.en || place.ko,
  }));

  const answerIndex = Math.floor(random() * 4);
  const choices = [...distractorChoices];
  choices.splice(answerIndex, 0, { ko, en });

  return { choices: choices.slice(0, 4), answerIndex };
}
