"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";
import { PinIcon, UsersIcon } from "./icons";
import { fetchPlatformStats, type PlatformStats } from "@/lib/db";
import { sampleSpots } from "@/lib/spots";

export default function Hero() {
  const { t } = useLang();
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    let alive = true;
    fetchPlatformStats()
      .then((next) => {
        if (alive) setStats(next);
      })
      .catch(() => {
        /* 스키마/네트워크가 없으면 샘플 문제 수만 표시한다 */
      });
    return () => {
      alive = false;
    };
  }, []);

  // 실제 데이터만 표시한다: 공개 문제 수(DB) + 기본 문제 수, 그리고 실제 참여(play_count) 합계.
  const playableSpots = (stats?.spots ?? 0) + sampleSpots.length;
  const plays = stats?.plays ?? 0;

  return (
    <section className="relative overflow-hidden rounded-[26px] bg-[linear-gradient(150deg,#4B3BF0_0%,#3B2BD6_45%,#241A93_100%)] px-5 pb-4 pt-5 text-white shadow-[0_10px_30px_-12px_rgba(59,43,214,0.65)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent/25 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl"
      />

      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-bold text-white/90 ring-1 ring-inset ring-white/20">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {t("hero.badge")}
      </span>

      <h1 className="mt-3 text-[27px] font-black leading-[1.22] tracking-tight">
        {t("hero.title1")}
        <br />
        {t("hero.title2")}
      </h1>
      <p className="mt-2 max-w-[260px] text-[12.5px] leading-relaxed text-white/75">
        {t("hero.sub")}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <p className="flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-semibold text-white/85">
          <PinIcon className="h-3.5 w-3.5" />
          {t("hero.statsSpots", { n: playableSpots })}
        </p>
        <p className="flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-semibold text-white/85">
          <UsersIcon className="h-3.5 w-3.5" />
          {plays > 0 ? t("hero.statsPlays", { n: plays.toLocaleString() }) : t("hero.freshStart")}
        </p>
      </div>

      <Link
        href={`/play/${sampleSpots[0].id}`}
        className="mt-3.5 flex w-full items-center justify-center rounded-2xl bg-white py-3 text-[13.5px] font-extrabold text-brand shadow-sm transition active:scale-[0.99]"
      >
        {t("hero.cta")}
      </Link>
    </section>
  );
}
