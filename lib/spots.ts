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
 * Step 4 첫 화면용 샘플 데이터.
 * Supabase `spots` 테이블이 비어 있거나 아직 스키마를 실행하지 않았을 때
 * 앱이 500 없이 그대로 동작하도록 남겨 둔 체험 문제다.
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
    playCount: 2341,
    uploader: "haru.travel",
    difficulty: "easy",
    minutesAgo: 180,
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
    playCount: 1876,
    uploader: "nomad.kim",
    difficulty: "normal",
    minutesAgo: 40,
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
