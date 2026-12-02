import type { LatLng } from "./geo";
import type { Lang } from "./i18n";

export type Localized<T = string> = Record<Lang, T>;
export type Difficulty = "easy" | "normal" | "hard";

export type Spot = {
  id: string;
  image: string;
  /** 문제 제목 (한/영) */
  title: Localized;
  /** 피드 카드에 보이는 힌트 문구 (정답은 노출하지 않는다) */
  teaser: Localized;
  /**
   * 체험용 샘플 문제에만 있다.
   * DB 문제의 정답은 서버(RPC submit_guess)만 알고 브라우저로 내려오지 않는다.
   */
  answer: (LatLng & { name: Localized }) | null;
  /** 샘플 문제에만 있다. DB 문제의 정답 번호는 서버 전용. */
  correctIndex: number | null;
  /** 4지선다 보기 (라이트 모드) */
  choices: Localized<string[]>;
  playCount: number;
  uploader: string;
  difficulty: Difficulty;
  minutesAgo: number;
  source: "sample" | "db";
};

/**
 * 기본(샘플) 문제.
 * Supabase `spots` 테이블이 비어 있거나 아직 스키마를 실행하지 않았을 때
 * 앱이 500 없이 그대로 동작하고, 첫 방문자가 로그인 전에도 바로 플레이할 수 있도록
 * 남겨 둔 체험 문제다. 사진은 public/spots/ 에 있고 출처는 public/spots/CREDITS.md.
 *
 * 샘플 문제는 실제 참여 기록이 없으므로 playCount/minutesAgo 는 0 이며,
 * 화면에서도 참여 수·등록 시각 대신 "샘플" 표시만 한다.
 */
export const sampleSpots: Spot[] = [
  {
    id: "namsan-seoul",
    image: "/spots/seoul.jpg",
    title: {
      ko: "해 질 녘 서울의 전망대",
      en: "A Seoul observatory at sunset",
    },
    teaser: {
      ko: "노을 진 도시를 내려다보는 전망대",
      en: "A tower looking down on a city at sunset",
    },
    answer: {
      lat: 37.5512,
      lng: 126.9882,
      name: { ko: "남산서울타워, 서울", en: "Namsan Seoul Tower, Seoul" },
    },
    choices: {
      ko: ["남산서울타워", "부산 광안대교", "인천 월미도", "대구 앞산전망대"],
      en: ["Namsan Seoul Tower", "Gwangandaegyo, Busan", "Wolmido, Incheon", "Apsan, Daegu"],
    },
    correctIndex: 0,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "easy",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "alfama-lisbon",
    image: "/spots/lisbon.jpg",
    title: {
      ko: "노란 트램이 오르는 골목",
      en: "The alley of the yellow tram",
    },
    teaser: {
      ko: "노란 트램이 오르는 타일 골목",
      en: "A yellow tram climbing a tiled alley",
    },
    answer: {
      lat: 38.7114,
      lng: -9.13,
      name: { ko: "리스본 알파마, 포르투갈", en: "Alfama, Lisbon, Portugal" },
    },
    choices: {
      ko: ["포르투 히베이라", "리스본 알파마", "마드리드 라 라티나", "세비야 산타크루스"],
      en: ["Ribeira, Porto", "Alfama, Lisbon", "La Latina, Madrid", "Santa Cruz, Seville"],
    },
    correctIndex: 1,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "eiffel-paris",
    image: "/spots/eiffel.jpg",
    title: {
      ko: "봄날의 철탑",
      en: "An iron tower in spring",
    },
    teaser: {
      ko: "꽃나무 너머로 솟은 철골 탑",
      en: "A wrought-iron tower rising behind spring blossoms",
    },
    answer: {
      lat: 48.8584,
      lng: 2.2945,
      name: { ko: "에펠탑, 파리", en: "Eiffel Tower, Paris" },
    },
    choices: {
      ko: ["도쿄 타워, 도쿄", "베를린 TV타워, 베를린", "에펠탑, 파리", "런던 아이, 런던"],
      en: ["Tokyo Tower, Tokyo", "TV Tower, Berlin", "Eiffel Tower, Paris", "London Eye, London"],
    },
    correctIndex: 2,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "easy",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "gyeongbokgung-seoul",
    image: "/spots/gyeongbokgung.jpg",
    title: {
      ko: "조선 왕조의 법궁",
      en: "The throne hall of a Joseon palace",
    },
    teaser: {
      ko: "넓은 월대 위, 두 층 처마의 전각",
      en: "A two-tiered hall on a wide stone terrace",
    },
    answer: {
      lat: 37.5779,
      lng: 126.9769,
      name: { ko: "경복궁 근정전, 서울", en: "Geunjeongjeon, Gyeongbokgung, Seoul" },
    },
    choices: {
      ko: ["창덕궁 인정전, 서울", "경복궁 근정전, 서울", "덕수궁 석조전, 서울", "종묘 정전, 서울"],
      en: [
        "Injeongjeon, Changdeokgung",
        "Geunjeongjeon, Gyeongbokgung",
        "Seokjojeon, Deoksugung",
        "Jeongjeon, Jongmyo",
      ],
    },
    correctIndex: 1,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "oia-santorini",
    image: "/spots/oia.jpg",
    title: {
      ko: "하얀 벽과 파란 지붕",
      en: "White walls and blue domes",
    },
    teaser: {
      ko: "절벽 위 마을의 파란 돔 교회",
      en: "Blue-domed churches on a cliffside village",
    },
    answer: {
      lat: 36.4618,
      lng: 25.3753,
      name: { ko: "오이아, 산토리니", en: "Oia, Santorini" },
    },
    choices: {
      ko: ["오이아, 산토리니", "리틀 베니스, 미코노스", "포시타노, 아말피", "카사블랑카 메디나"],
      en: ["Oia, Santorini", "Little Venice, Mykonos", "Positano, Amalfi", "Medina, Casablanca"],
    },
    correctIndex: 0,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "sydney-opera",
    image: "/spots/sydney.jpg",
    title: {
      ko: "항구의 조개껍질 지붕",
      en: "Shell roofs on the harbour",
    },
    teaser: {
      ko: "밤 물결 위로 빛나는 하얀 지붕",
      en: "White shells glowing over the night water",
    },
    answer: {
      lat: -33.8568,
      lng: 151.2153,
      name: { ko: "시드니 오페라하우스, 시드니", en: "Sydney Opera House, Sydney" },
    },
    choices: {
      ko: ["오클랜드 하버브리지, 오클랜드", "홍콩 컬처럴센터, 홍콩", "두바이 오페라하우스, 두바이", "시드니 오페라하우스, 시드니"],
      en: [
        "Auckland Harbour Bridge, Auckland",
        "Hong Kong Cultural Centre, Hong Kong",
        "Dubai Opera, Dubai",
        "Sydney Opera House, Sydney",
      ],
    },
    correctIndex: 3,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "easy",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "machu-picchu",
    image: "/spots/machu.jpg",
    title: {
      ko: "구름 위의 잃어버린 도시",
      en: "The lost city above the clouds",
    },
    teaser: {
      ko: "안데스 산허리의 계단식 돌밭",
      en: "Terraced stone ruins on an Andean ridge",
    },
    answer: {
      lat: -13.1631,
      lng: -72.545,
      name: { ko: "마추픽추, 페루", en: "Machu Picchu, Peru" },
    },
    choices: {
      ko: ["치첸이트사, 멕시코", "티칼, 과테말라", "마추픽추, 페루", "나스카, 페루"],
      en: ["Chichen Itza, Mexico", "Tikal, Guatemala", "Machu Picchu, Peru", "Nazca, Peru"],
    },
    correctIndex: 2,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "hard",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "colosseum-rome",
    image: "/spots/colosseum.jpg",
    title: {
      ko: "노을 진 원형 경기장",
      en: "An amphitheatre at dusk",
    },
    teaser: {
      ko: "겹겹의 아치가 이어진 거대한 극장",
      en: "Rings of arches on a vast ancient arena",
    },
    answer: {
      lat: 41.8902,
      lng: 12.4922,
      name: { ko: "콜로세움, 로마", en: "Colosseum, Rome" },
    },
    choices: {
      ko: ["콜로세움, 로마", "아크로폴리스, 아테네", "님 원형경기장, 프랑스", "페트라, 요르단"],
      en: ["Colosseum, Rome", "Acropolis, Athens", "Arena of Nimes, France", "Petra, Jordan"],
    },
    correctIndex: 0,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "hallstatt-austria",
    image: "/spots/hallstatt.jpg",
    title: {
      ko: "호숫가 산골 마을",
      en: "A village on an alpine lake",
    },
    teaser: {
      ko: "뾰족한 첨탑과 잔잔한 호수",
      en: "A slender spire above a still lake",
    },
    answer: {
      lat: 47.5622,
      lng: 13.6493,
      name: { ko: "할슈타트, 오스트리아", en: "Hallstatt, Austria" },
    },
    choices: {
      ko: ["브리엔츠, 스위스", "할슈타트, 오스트리아", "체스키크롬로프, 체코", "안시, 프랑스"],
      en: ["Brienz, Switzerland", "Hallstatt, Austria", "Cesky Krumlov, Czechia", "Annecy, France"],
    },
    correctIndex: 1,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "hard",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "gamcheon-busan",
    image: "/spots/gamcheon.jpg",
    title: {
      ko: "언덕을 타고 붙은 색색의 집들",
      en: "Colourful houses stacked up a hillside",
    },
    teaser: {
      ko: "계단 골목 사이로 벽화가 이어지는 산비탈 마을",
      en: "A hillside village of stairways and painted walls",
    },
    answer: {
      lat: 35.0974,
      lng: 129.0106,
      name: { ko: "감천문화마을, 부산", en: "Gamcheon Culture Village, Busan" },
    },
    choices: {
      ko: ["북촌한옥마을, 서울", "전주 한옥마을, 전주", "감천문화마을, 부산", "이화벽화마을, 서울"],
      en: [
        "Bukchon Hanok Village, Seoul",
        "Jeonju Hanok Village, Jeonju",
        "Gamcheon Culture Village, Busan",
        "Ihwa Mural Village, Seoul",
      ],
    },
    correctIndex: 2,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "seongsan-jeju",
    image: "/spots/seongsan.jpg",
    title: {
      ko: "바다를 등진 초록 봉우리",
      en: "A green peak with the sea at its back",
    },
    teaser: {
      ko: "성벽처럼 깎인 절벽 위로 풀밭이 이어진 봉우리",
      en: "A grassy peak ringed by cliff-like walls",
    },
    answer: {
      lat: 33.4586,
      lng: 126.9425,
      name: { ko: "성산일출봉, 제주", en: "Seongsan Ilchulbong, Jeju" },
    },
    choices: {
      ko: ["새별오름, 제주", "성산일출봉, 제주", "용눈이오름, 제주", "다랑쉬오름, 제주"],
      en: ["Saebyeol Oreum, Jeju", "Seongsan Ilchulbong, Jeju", "Yongnuni Oreum, Jeju", "Darangshi Oreum, Jeju"],
    },
    correctIndex: 1,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "cheomseongdae-gyeongju",
    image: "/spots/cheomseongdae.jpg",
    title: {
      ko: "돌을 다듬어 쌓은 병 모양 탑",
      en: "A bottle-shaped tower of cut stones",
    },
    teaser: {
      ko: "넓은 들판 가운데 홀로 선 곡선의 석조 구조물",
      en: "A curved stone tower standing alone in a wide field",
    },
    answer: {
      lat: 35.8347,
      lng: 129.219,
      name: { ko: "첨성대, 경주", en: "Cheomseongdae, Gyeongju" },
    },
    choices: {
      ko: ["석빙고, 경주", "분황사 모전석탑, 경주", "미륵사지 석탑, 익산", "첨성대, 경주"],
      en: ["Seokbinggo, Gyeongju", "Bunhwangsa Stone Pagoda, Gyeongju", "Mireuksa Pagoda, Iksan", "Cheomseongdae, Gyeongju"],
    },
    correctIndex: 3,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "fushimi-inari-kyoto",
    image: "/spots/fushimi.jpg",
    title: {
      ko: "끝없이 이어지는 주홍빛 문",
      en: "Endless gates of vermilion",
    },
    teaser: {
      ko: "산길을 따라 빽빽하게 세워진 주홍 기둥",
      en: "Vermilion pillars crowding a mountain path",
    },
    answer: {
      lat: 34.9671,
      lng: 135.7727,
      name: { ko: "후시미이나리, 교토", en: "Fushimi Inari Taisha, Kyoto" },
    },
    choices: {
      ko: ["후시미이나리, 교토", "기요미즈데라, 교토", "이쓰쿠시마 신사, 히로시마", "센소지, 도쿄"],
      en: ["Fushimi Inari Taisha, Kyoto", "Kiyomizu-dera, Kyoto", "Itsukushima Shrine, Hiroshima", "Senso-ji, Tokyo"],
    },
    correctIndex: 0,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "tower-bridge-london",
    image: "/spots/towerbridge.jpg",
    title: {
      ko: "두 첨탑을 잇는 다리",
      en: "A bridge between two towers",
    },
    teaser: {
      ko: "강 위로 가운데가 들려 올라가는 석조 다리",
      en: "A stone bridge whose middle lifts over the river",
    },
    answer: {
      lat: 51.5055,
      lng: -0.0754,
      name: { ko: "타워브리지, 런던", en: "Tower Bridge, London" },
    },
    choices: {
      ko: ["런던브리지, 런던", "웨스트민스터브리지, 런던", "타워브리지, 런던", "밀레니엄브리지, 런던"],
      en: ["London Bridge, London", "Westminster Bridge, London", "Tower Bridge, London", "Millennium Bridge, London"],
    },
    correctIndex: 2,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "easy",
    minutesAgo: 0,
    source: "sample",
  },
  {
    id: "wat-arun-bangkok",
    image: "/spots/watarun.jpg",
    title: {
      ko: "강 건너 빛나는 사원의 첨탑",
      en: "A temple spire glowing across the river",
    },
    teaser: {
      ko: "나룻배가 오가는 강가에 솟은 장식된 탑",
      en: "An ornate tower on a river busy with boats",
    },
    answer: {
      lat: 13.7437,
      lng: 100.4887,
      name: { ko: "왓아룬, 방콕", en: "Wat Arun, Bangkok" },
    },
    choices: {
      ko: ["왓포, 방콕", "왓아룬, 방콕", "왓프라깨우, 방콕", "왓트라이밋, 방콕"],
      en: ["Wat Pho, Bangkok", "Wat Arun, Bangkok", "Wat Phra Kaew, Bangkok", "Wat Traimit, Bangkok"],
    },
    correctIndex: 1,
    playCount: 0,
    uploader: "SpotGuess",
    difficulty: "normal",
    minutesAgo: 0,
    source: "sample",
  },
];

export function getSpot(id: string): Spot | undefined {
  return sampleSpots.find((spot) => spot.id === id);
}

export type LeaderRow = {
  rank: number;
  name: string;
  score: number;
  solved: number;
  level: string;
  isMe?: boolean;
};

export const weeklyLeaderboard: LeaderRow[] = [
  { rank: 1, name: "mina.g", score: 18420, solved: 31, level: "master" },
  { rank: 2, name: "kenji_osaka", score: 17110, solved: 29, level: "master" },
  { rank: 3, name: "haru.travel", score: 15980, solved: 27, level: "explorer" },
  { rank: 4, name: "luca.bergamo", score: 14330, solved: 25, level: "explorer" },
  { rank: 5, name: "nomad.kim", score: 13905, solved: 24, level: "explorer" },
  { rank: 6, name: "sora_p", score: 12480, solved: 22, level: "traveler" },
  { rank: 7, name: "amelie.paris", score: 11230, solved: 20, level: "traveler" },
];
