"use client";

import { useEffect, useMemo, useState } from "react";
import { useLang } from "./LangProvider";
import SpotCard from "./SpotCard";
import { fetchPublicSpots } from "@/lib/db";
import { sampleSpots, type Spot } from "@/lib/spots";

type Tab = "new" | "hot";

export default function HomeFeed() {
  const { t } = useLang();
  const [tab, setTab] = useState<Tab>("new");
  const [dbSpots, setDbSpots] = useState<Spot[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchPublicSpots(30)
      .then((rows) => {
        if (alive) setDbSpots(rows);
      })
      .catch(() => {
        /* 스키마/권한이 아직 없으면 샘플만 보여준다 */
      })
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const spots = useMemo(() => {
    const dbIds = new Set(dbSpots.map((spot) => spot.id));
    const merged = [...dbSpots, ...sampleSpots.filter((spot) => !dbIds.has(spot.id))];
    return tab === "hot" ? [...merged].sort((a, b) => b.playCount - a.playCount) : merged;
  }, [dbSpots, tab]);

  return (
    <section>
      <div className="flex items-end justify-between px-0.5">
        <div>
          <h2 className="text-[15px] font-extrabold text-ink">{t("feed.title")}</h2>
          <p className="mt-0.5 text-[11px] text-ink-soft/75">
            {loaded && dbSpots.length === 0 ? t("feed.sampleOnly") : t("feed.sub")}
          </p>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setTab("new")}
            aria-pressed={tab === "new"}
            className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold transition ${
              tab === "new" ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line"
            }`}
          >
            {t("feed.chipNew")}
          </button>
          <button
            type="button"
            onClick={() => setTab("hot")}
            aria-pressed={tab === "hot"}
            className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold transition ${
              tab === "hot" ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line"
            }`}
          >
            {t("feed.chipHot")}
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-3.5">
        {spots.map((spot, i) => (
          <SpotCard key={spot.id} spot={spot} index={i} />
        ))}
      </div>
    </section>
  );
}
