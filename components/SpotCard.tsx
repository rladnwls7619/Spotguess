"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { ChevronRightIcon, FlameIcon } from "./icons";
import type { Spot } from "@/lib/spots";

export default function SpotCard({ spot, index }: { spot: Spot; index: number }) {
  const { lang, t } = useLang();
  const timeAgo =
    spot.minutesAgo >= 60
      ? t("feed.hoursAgo", { n: Math.floor(spot.minutesAgo / 60) })
      : t("feed.minutesAgo", { n: spot.minutesAgo });

  return (
    <article className="overflow-hidden rounded-3xl bg-white ring-1 ring-line/70 shadow-[0_3px_14px_rgba(20,20,43,0.05)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={spot.image}
          alt={spot.title[lang] || spot.teaser[lang]}
          fill
          sizes="(max-width: 480px) 100vw, 480px"
          priority={index === 0}
          className="object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          {spot.source === "sample" ? (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-extrabold text-ink-soft">
              {t("feed.sample")}
            </span>
          ) : index === 1 ? (
            <span className="flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10.5px] font-extrabold text-ink">
              <FlameIcon className="h-3 w-3" strokeWidth={2.2} />
              HOT
            </span>
          ) : (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-extrabold text-brand">
              NEW
            </span>
          )}
          <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-sm">
            {t(`diff.${spot.difficulty}`)}
          </span>
        </div>

        <div className="absolute bottom-2.5 left-3 flex items-center gap-2 text-[11px] font-semibold text-white/95">
          {spot.source === "sample" ? null : (
            <>
              <span className="rounded-full bg-black/30 px-2 py-0.5 backdrop-blur-sm">
                {t("feed.plays", { n: spot.playCount.toLocaleString() })}
              </span>
              <span className="rounded-full bg-black/30 px-2 py-0.5 backdrop-blur-sm">
                {timeAgo}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 px-3.5 py-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[12px] font-extrabold uppercase text-brand">
          {spot.uploader.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14px] font-bold text-ink">{spot.title[lang]}</h3>
          <p className="mt-0.5 truncate text-[11.5px] text-ink-soft/80">{spot.teaser[lang]}</p>
          <p className="mt-0.5 truncate text-[10.5px] text-ink-soft/60">
            {t("feed.by", { name: spot.uploader })}
          </p>
          {spot.source === "sample" ? (
            <Link
              href={`/spots/${spot.id}`}
              className="mt-0.5 inline-flex text-[10.5px] font-bold text-brand/80 underline underline-offset-2"
            >
              {t("card.guide")}
            </Link>
          ) : null}
        </div>
        <Link
          href={`/play/${spot.id}`}
          className="flex shrink-0 items-center gap-1 rounded-full bg-brand px-3 py-1.5 text-[12.5px] font-bold text-white shadow-sm shadow-brand/30 transition active:scale-[0.97]"
        >
          {t("feed.play")}
          <ChevronRightIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
        </Link>
      </div>
    </article>
  );
}
