"use client";

import Link from "next/link";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useLang } from "@/components/LangProvider";
import { getSpotGuide } from "@/lib/spot-guides";

const PICKS = ["namsan-seoul", "eiffel-paris", "fushimi-inari-kyoto"]
  .map((id) => getSpotGuide(id))
  .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide));

/**
 * 404 화면.
 * 애드센스 정책상 오류 화면에는 광고를 붙일 수 없으므로
 * BottomDock 에 withAd 를 주지 않고, 로더 스크립트도 불러오지 않는다.
 */
export default function NotFound() {
  const { lang, t } = useLang();

  return (
    <>
      <Header />
      <main className="px-4 pb-[120px] pt-10 text-center">
        <p className="text-[42px] font-black leading-none text-brand/20">404</p>
        <h1 className="mt-2 text-[19px] font-extrabold text-ink">{t("nf.title")}</h1>
        <p className="mx-auto mt-2 max-w-[300px] text-[12.5px] leading-relaxed text-ink-soft">
          {t("nf.desc")}
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <Link
            href="/"
            className="flex w-full items-center justify-center rounded-2xl bg-brand py-3.5 text-[13.5px] font-extrabold text-white shadow-lg shadow-brand/25"
          >
            {t("nf.home")}
          </Link>
          <Link
            href="/how-to-play"
            className="flex w-full items-center justify-center rounded-2xl border border-line bg-white py-3 text-[12.5px] font-bold text-ink"
          >
            {t("nf.guide")}
          </Link>
          <Link
            href="/spots"
            className="flex w-full items-center justify-center rounded-2xl border border-line bg-white py-3 text-[12.5px] font-bold text-ink"
          >
            {t("nf.spots")}
          </Link>
        </div>

        <ul className="mt-6 space-y-1.5 text-left">
          {PICKS.map((guide) => (
            <li key={guide.id}>
              <Link
                href={`/spots/${guide.id}`}
                className="text-[11.5px] font-semibold text-brand underline underline-offset-2"
              >
                {guide.name[lang]}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <SiteFooter />
        </div>
      </main>
      <BottomDock />
    </>
  );
}
