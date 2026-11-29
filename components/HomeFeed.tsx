"use client";

import { useLang } from "./LangProvider";
import SpotCard from "./SpotCard";
import type { Spot } from "@/lib/spots";

export default function HomeFeed({ spots }: { spots: Spot[] }) {
  const { t } = useLang();

  return (
    <section>
      <div className="flex items-end justify-between px-0.5">
        <div>
          <h2 className="text-[15px] font-extrabold text-ink">{t("feed.title")}</h2>
          <p className="mt-0.5 text-[11px] text-ink-soft/75">{t("feed.sub")}</p>
        </div>
        <div className="flex gap-1">
          <span className="rounded-full bg-ink px-2.5 py-1 text-[10.5px] font-bold text-white">
            {t("feed.chipNew")}
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-bold text-ink-soft ring-1 ring-line">
            {t("feed.chipHot")}
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-3.5">
        {spots.map((spot, i) => (
          <SpotCard key={spot.id} spot={spot} index={i} />
        ))}
      </div>

      <button
        type="button"
        className="mt-3 w-full rounded-2xl border border-line bg-white py-2.5 text-[12.5px] font-bold text-ink-soft"
      >
        {t("feed.more")}
      </button>
    </section>
  );
}
