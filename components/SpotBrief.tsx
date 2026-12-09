"use client";

import Link from "next/link";
import { useLang } from "@/components/LangProvider";
import type { Spot } from "@/lib/spots";

/**
 * 문제 화면 아래에 붙는 문제 소개 (서버에서도 렌더되는 정적 문장).
 *
 * 왜 필요한가: 예전 /play/[id] 의 첫 HTML 은 "문제를 불러오는 중..." 뿐이어서
 * 크롤러가 읽을 내용이 없었다. 여기에는 제목·힌트·난이도·출제자 같은 공개 정보만 담고,
 * 정답 이름·좌표는 절대 넣지 않는다.
 */
export default function SpotBrief({ spot }: { spot: Spot }) {
  const { lang } = useLang();

  const copy =
    lang === "ko"
      ? {
          title: "이 문제에 대하여",
          by: (name: string) => `${name} 님이 올린 문제`,
          sample: "SpotGuess가 준비한 샘플 문제로, 랭킹에는 저장되지 않습니다.",
          plays: (n: string) => `지금까지 ${n}명이 도전했습니다.`,
          diff: (d: string) => `난이도 ${d}`,
          hintTitle: "사진 속 단서",
          hintBody:
            "간판의 문자, 건축 양식, 차량의 진행 방향, 식생과 계절을 차례로 살펴보면 후보를 크게 줄일 수 있습니다. 지도 핀 모드는 도시만 맞혀도 수백 점이 남습니다.",
          guide: "게임 방법과 점수 계산",
          spotGuide: "이 명소의 이야기 읽기",
          more: "비슷한 문제 더 풀기",
        }
      : {
          title: "About this spot",
          by: (name: string) => `Uploaded by ${name}`,
          sample: "A sample spot from SpotGuess — it does not count towards the ranking.",
          plays: (n: string) => `${n} players have tried it so far.`,
          diff: (d: string) => `Difficulty: ${d}`,
          hintTitle: "Clues in the photo",
          hintBody:
            "Work through the script on signs, the building style, which way traffic flows, and the plants and season — each one narrows the shortlist. In map-pin mode, getting the city right still earns hundreds of points.",
          guide: "How to play and scoring",
          spotGuide: "Read the story of this place",
          more: "Play more spots",
        };

  const difficulty = { easy: lang === "ko" ? "쉬움" : "Easy", normal: lang === "ko" ? "보통" : "Medium", hard: lang === "ko" ? "어려움" : "Hard" }[
    spot.difficulty
  ];

  return (
    <section className="mt-2 px-4 pb-4">
      <div className="rounded-2xl bg-white p-4 ring-1 ring-line/70">
        <h2 className="text-[13.5px] font-extrabold text-ink">{copy.title}</h2>
        <p className="mt-1 text-[13px] font-bold leading-snug text-ink">{spot.title[lang]}</p>
        <ul className="mt-2 flex flex-wrap items-center gap-1.5">
          <li className="rounded-full bg-canvas px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
            {copy.by(spot.uploader)}
          </li>
          <li className="rounded-full bg-brand-soft px-2 py-0.5 text-[10.5px] font-bold text-brand">
            {copy.diff(difficulty)}
          </li>
          <li className="rounded-full bg-canvas px-2 py-0.5 text-[10.5px] font-semibold text-ink-soft">
            {spot.source === "sample"
              ? copy.sample
              : copy.plays(spot.playCount.toLocaleString())}
          </li>
        </ul>

        <h3 className="mt-3 text-[12px] font-extrabold text-ink">{copy.hintTitle}</h3>
        <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft/85">{spot.teaser[lang]}</p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-soft">{copy.hintBody}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link
            href="/how-to-play"
            className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {copy.guide}
          </Link>
          {spot.source === "sample" ? (
            <Link
              href={`/spots/${spot.id}`}
              className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand"
            >
              {copy.spotGuide}
            </Link>
          ) : null}
          <Link
            href="/spots"
            className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {lang === "ko" ? "명소 도감" : "Spot guide"}
          </Link>
          <Link
            href="/"
            className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {copy.more}
          </Link>
        </div>
      </div>
    </section>
  );
}
