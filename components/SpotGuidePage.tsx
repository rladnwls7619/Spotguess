"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useLang } from "@/components/LangProvider";
import type { SpotGuide } from "@/lib/spot-guides";

/**
 * 명소 도감 상세.
 * 문제를 풀기 전에 읽으면 정답이 보이는 페이지라, 맨 위에 스포일러 안내를 둔다.
 */
export default function SpotGuidePage({
  guide,
  next,
  prev,
}: {
  guide: SpotGuide;
  next: SpotGuide;
  prev: SpotGuide;
}) {
  const { lang } = useLang();
  const copy =
    lang === "ko"
      ? {
          spoiler: "이 페이지에는 정답 지역이 나옵니다. 먼저 풀어 보고 읽는 편이 재미있습니다.",
          intro: "명소 이야기",
          clues: "사진에서 읽는 단서",
          lookalikes: "비슷한 곳과 구분하는 법",
          credit: "사진 출처",
          author: "촬영",
          license: "라이선스",
          original: "원본 페이지",
          play: "이 사진으로 플레이",
          all: "명소 도감 전체 보기",
          prev: "이전 명소",
          next: "다음 명소",
          coords: "정답 좌표",
        }
      : {
          spoiler: "This page shows the answer location. It is more fun to play first.",
          intro: "About the place",
          clues: "Clues in the photo",
          lookalikes: "Telling it apart",
          credit: "Photo credit",
          author: "Photographer",
          license: "Licence",
          original: "Original file",
          play: "Play this photo",
          all: "See the whole spot guide",
          prev: "Previous spot",
          next: "Next spot",
          coords: "Answer coordinates",
        };

  return (
    <>
      <Header back />
      <main className="px-4 pb-[188px] pt-3">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl ring-1 ring-line/70">
          <Image
            src={`/spots/${fileOf(guide.credit.file)}`}
            alt={guide.name[lang]}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            priority
            className="object-cover"
          />
        </div>

        <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-amber-800">
          {copy.spoiler}
        </p>

        <h1 className="mt-3 text-[21px] font-extrabold leading-tight text-ink">
          {guide.name[lang]}
        </h1>
        <p className="mt-1 text-[12px] font-bold text-brand/80">{guide.region[lang]}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-soft/80">{guide.tagline[lang]}</p>
        <p className="mt-1 text-[10.5px] font-medium text-ink-soft/50">
          {copy.coords}: {guide.coords}
        </p>

        <section className="mt-3 rounded-2xl bg-white p-4 ring-1 ring-line/70">
          <h2 className="text-[13.5px] font-extrabold text-ink">{copy.intro}</h2>
          <div className="mt-1.5 space-y-2">
            {guide.intro.map((paragraph, i) => (
              <p key={i} className="text-[12.5px] leading-[1.85] text-ink-soft">
                {paragraph[lang]}
              </p>
            ))}
          </div>
        </section>

        <section className="mt-2.5 rounded-2xl bg-white p-4 ring-1 ring-line/70">
          <h2 className="text-[13.5px] font-extrabold text-ink">{copy.clues}</h2>
          <ul className="mt-1.5 space-y-1.5">
            {guide.clues.map((clue, i) => (
              <li key={i} className="flex gap-2 text-[12.5px] leading-[1.75] text-ink-soft">
                <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand/60" />
                <span>{clue[lang]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-2.5 rounded-2xl bg-white p-4 ring-1 ring-line/70">
          <h2 className="text-[13.5px] font-extrabold text-ink">{copy.lookalikes}</h2>
          <ul className="mt-1.5 space-y-1.5">
            {guide.lookalikes.map((item, i) => (
              <li key={i} className="flex gap-2 text-[12.5px] leading-[1.75] text-ink-soft">
                <span className="mt-[3px] shrink-0 text-[11px] font-extrabold text-brand/70">
                  {i + 1}.
                </span>
                <span>{item[lang]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-2.5 rounded-2xl bg-canvas p-4 ring-1 ring-line/70">
          <h2 className="text-[12px] font-extrabold text-ink">{copy.credit}</h2>
          <dl className="mt-1.5 space-y-0.5 text-[11px] leading-relaxed text-ink-soft/80">
            <div className="flex gap-1.5">
              <dt className="shrink-0 font-bold">{copy.author}</dt>
              <dd>{guide.credit.author[lang]}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="shrink-0 font-bold">{copy.license}</dt>
              <dd>{guide.credit.license}</dd>
            </div>
            {guide.credit.url ? (
              <div className="flex gap-1.5">
                <dt className="shrink-0 font-bold">{copy.original}</dt>
                <dd>
                  <a
                    href={guide.credit.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="break-all text-brand underline underline-offset-2"
                  >
                    Wikimedia Commons
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </section>

        <Link
          href={`/play/${guide.id}`}
          className="mt-3 flex w-full items-center justify-center rounded-2xl bg-brand py-3.5 text-[13.5px] font-extrabold text-white shadow-lg shadow-brand/25"
        >
          {copy.play}
        </Link>

        <div className="mt-2 flex gap-2">
          <Link
            href={`/spots/${prev.id}`}
            className="flex flex-1 items-center justify-center rounded-xl border border-line bg-white py-2.5 text-[11.5px] font-bold text-ink"
          >
            ← {copy.prev}
          </Link>
          <Link
            href={`/spots/${next.id}`}
            className="flex flex-1 items-center justify-center rounded-xl border border-line bg-white py-2.5 text-[11.5px] font-bold text-ink"
          >
            {copy.next} →
          </Link>
        </div>
        <Link
          href="/spots"
          className="mt-2 flex items-center justify-center py-2 text-[11.5px] font-bold text-ink-soft underline underline-offset-2"
        >
          {copy.all}
        </Link>

        <SiteFooter />
      </main>
      <BottomDock withAd />
    </>
  );
}

function fileOf(file: string): string {
  return file.replace(/^\/?spots\//, "");
}
