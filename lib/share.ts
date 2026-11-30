import { formatDistance } from "./geo";
import { translate, type DictKey, type Lang } from "./i18n";

/**
 * 결과 공유 문구.
 *  - 카카오톡·X·디스코드처럼 짧게 읽히도록 3줄(헤드라인 / 도발 한 줄 / 링크)로 만든다.
 *  - 정답 이름은 넣지 않는다. 링크를 받은 친구가 직접 풀어야 하므로 스포일러 금지.
 */
export type ShareOutcome = {
  mode: "light" | "map";
  isCorrect: boolean;
  score: number;
  distanceKm: number | null;
};

/** 점수대별 티어 이름. 지도 핀 모드는 1,000점 만점, 라이트 모드는 100점 정답. */
export function tierFor(outcome: ShareOutcome): DictKey {
  if (outcome.mode === "light") {
    return outcome.isCorrect ? "tier.nailed" : "tier.missed";
  }
  if (outcome.score >= 900) return "tier.wizard";
  if (outcome.score >= 600) return "tier.street";
  if (outcome.score >= 300) return "tier.warm";
  if (outcome.score > 0) return "tier.couch";
  return "tier.world";
}

type PitchKey = DictKey;

/** 결과에 맞춰 도발 문구를 고른다. 점수가 높을수록 더 건방지게. */
function pitchFor(outcome: ShareOutcome): PitchKey {
  if (outcome.mode === "light") {
    return outcome.isCorrect ? "share.pitch.hot" : "share.pitch.missed";
  }
  if (outcome.score >= 600) return "share.pitch.hot";
  if (outcome.score >= 200) return "share.pitch.warm";
  return "share.pitch.cold";
}

export type ShareCopy = {
  /** 결과 요약 한 줄 (제목 · 점수 · 티어) */
  headline: string;
  /** 경쟁심 자극 한 줄 */
  pitch: string;
  /** 헤드라인 + 문구 (Web Share text) */
  text: string;
  /** 위 text + 플레이 URL (클립보드 복사) */
  fullText: string;
  /** 공유 시트 제목 */
  title: string;
};

export function buildShareCopy(
  outcome: ShareOutcome,
  spotTitle: string,
  lang: Lang,
  url: string
): ShareCopy {
  const tier = translate(lang, tierFor(outcome));
  const distance =
    outcome.distanceKm === null ? "" : formatDistance(outcome.distanceKm, lang);

  const headline = translate(
    lang,
    outcome.mode === "map" && distance ? "share.headlineDistance" : "share.headline",
    {
      title: spotTitle,
      score: outcome.score.toLocaleString(lang === "ko" ? "ko-KR" : "en-US"),
      tier,
      d: distance,
    }
  );

  const pitch = translate(lang, pitchFor(outcome), { d: distance });
  const text = `${headline}\n${pitch}`;

  return {
    headline,
    pitch,
    text,
    fullText: `${text}\n${url}`,
    title: `${spotTitle} · SpotGuess`,
  };
}
