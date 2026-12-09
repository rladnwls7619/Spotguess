"use client";

import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useLang } from "@/components/LangProvider";
import { spotGuides } from "@/lib/spot-guides";

/**
 * 명소 도감 목록.
 * 문제 카드에는 한 줄 힌트만 있으므로, 각 명소의 사진과 소개 글을 여기서 이어 준다.
 */
export default function SpotsIndex() {
  const { lang } = useLang();
  const copy =
    lang === "ko"
      ? {
          title: "명소 도감",
          sub: "지금 SpotGuess에서 풀 수 있는 15곳의 사진과 이야기",
          intro:
            "이 도감은 기본 문제로 들어 있는 15개 명소를 한 곳에 모은 것입니다. 각 페이지에는 명소의 배경, 사진에서 읽을 수 있는 단서, 비슷한 곳과 구분하는 법, 사진 촬영자와 라이선스가 정리되어 있습니다. 플레이 전에 읽으면 정답률이 올라가고, 플레이 후에 읽으면 그 장소가 오래 기억에 남습니다.",
          guide: "이야기 보기",
          play: "이 사진으로 플레이",
          count: "15곳",
        }
      : {
          title: "Spot guide",
          sub: "Photos and stories from the 15 places you can play right now",
          intro:
            "This guide collects the 15 places that ship as built-in spots. Each page covers the background of the place, the clues readable in the photo, how to tell it apart from lookalikes, and the photographer and licence for the image. Read before playing to sharpen your guesses; read after to remember where you have been.",
          guide: "Read the story",
          play: "Play this photo",
          count: "15 places",
        };

  return (
    <>
      <Header />
      <main className="px-4 pb-[188px] pt-4">
        <nav aria-label="SpotGuess guide" className="flex flex-wrap gap-1.5">
          <Link
            href="/about"
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {lang === "ko" ? "소개" : "About"}
          </Link>
          <Link
            href="/how-to-play"
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {lang === "ko" ? "게임 방법" : "How to play"}
          </Link>
          <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">
            {lang === "ko" ? "명소 도감" : "Spot guide"}
          </span>
          <Link
            href="/faq"
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            FAQ
          </Link>
        </nav>

        <h1 className="mt-4 text-[22px] font-extrabold leading-tight text-ink">{copy.title}</h1>
        <p className="mt-1 text-[12.5px] font-semibold text-brand/80">{copy.sub}</p>
        <p className="mt-3 rounded-2xl bg-white p-4 text-[12.5px] leading-[1.8] text-ink-soft ring-1 ring-line/70">
          {copy.intro}
        </p>

        <ul className="mt-3 space-y-2.5">
          {spotGuides.map((guide) => (
            <li key={guide.id}>
              <article className="overflow-hidden rounded-2xl bg-white ring-1 ring-line/70">
                <Link href={`/spots/${guide.id}`} className="flex items-center gap-3 p-2.5">
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-canvas">
                    <Image
                      src={`/spots/${creditFile(guide.credit.file)}`}
                      alt={guide.name[lang]}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-extrabold text-ink">
                      {guide.name[lang]}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] font-semibold text-brand/70">
                      {guide.region[lang]}
                    </span>
                    <span className="mt-1 block text-[11px] leading-snug text-ink-soft/80">
                      {guide.tagline[lang]}
                    </span>
                  </span>
                </Link>
              </article>
            </li>
          ))}
        </ul>

        <SiteFooter />
      </main>
      <BottomDock withAd />
    </>
  );
}

/** credit.file 은 public/spots 안의 파일 이름이다. */
function creditFile(file: string): string {
  return file.replace(/^\/?spots\//, "");
}
