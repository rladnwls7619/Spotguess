"use client";

import { useState } from "react";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import { useLang } from "@/components/LangProvider";
import { TrophyIcon } from "@/components/icons";
import { weeklyLeaderboard } from "@/lib/spots";

export default function LeaderboardPage() {
  const { t } = useLang();
  const [tab, setTab] = useState<"weekly" | "all">("weekly");
  const rows = weeklyLeaderboard.map((row) =>
    tab === "all"
      ? { ...row, score: Math.round(row.score * 4.3), solved: Math.round(row.solved * 4.1) }
      : row
  );

  return (
    <>
      <Header />
      <main className="px-4 pb-[172px] pt-4">
        <h1 className="text-[20px] font-extrabold text-ink">{t("rank.title")}</h1>
        <p className="mt-1 text-[12.5px] text-ink-soft/80">{t("rank.sub")}</p>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 ring-1 ring-line/70">
          <button
            type="button"
            onClick={() => setTab("weekly")}
            aria-pressed={tab === "weekly"}
            className={`rounded-xl py-2 text-[12.5px] font-bold transition ${
              tab === "weekly" ? "bg-brand text-white shadow-sm shadow-brand/25" : "text-ink-soft"
            }`}
          >
            {t("rank.weekly")}
          </button>
          <button
            type="button"
            onClick={() => setTab("all")}
            aria-pressed={tab === "all"}
            className={`rounded-xl py-2 text-[12.5px] font-bold transition ${
              tab === "all" ? "bg-brand text-white shadow-sm shadow-brand/25" : "text-ink-soft"
            }`}
          >
            {t("rank.allTime")}
          </button>
        </div>

        <div className="mt-3 overflow-hidden rounded-2xl bg-white ring-1 ring-line/70">
          <div className="flex items-center gap-3 border-b border-line/70 px-3.5 py-2 text-[10.5px] font-bold uppercase tracking-wide text-ink-soft/70">
            <span className="w-6">#</span>
            <span className="flex-1">{t("rank.colUser")}</span>
            <span className="w-16 text-right">{t("rank.colScore")}</span>
            <span className="w-10 text-right">{t("rank.colSolved")}</span>
          </div>
          <ul>
            {rows.map((row) => (
              <li
                key={row.name}
                className="flex items-center gap-3 border-b border-line/50 px-3.5 py-2.5 last:border-0"
              >
                <span
                  className={`w-6 text-[12px] font-extrabold ${
                    row.rank <= 3 ? "text-brand" : "text-ink-soft/60"
                  }`}
                >
                  {row.rank}
                </span>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[10px] font-extrabold uppercase text-brand">
                    {row.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-bold text-ink">
                      {row.name}
                    </span>
                    <span className="block text-[10px] text-ink-soft/70">{row.level}</span>
                  </span>
                </div>
                <span className="w-16 text-right text-[12.5px] font-extrabold text-ink">
                  {row.score.toLocaleString()}
                </span>
                <span className="w-10 text-right text-[11.5px] text-ink-soft">{row.solved}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/60 p-3.5">
          <TrophyIcon className="h-5 w-5 shrink-0 text-brand" />
          <p className="text-[11.5px] leading-relaxed text-brand/90">{t("rank.soon")}</p>
        </div>
      </main>
      <BottomDock />
    </>
  );
}
