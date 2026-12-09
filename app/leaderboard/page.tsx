"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useAuth } from "@/components/AuthProvider";
import { useLang } from "@/components/LangProvider";
import { TrophyIcon } from "@/components/icons";
import { rankingNotes } from "@/lib/content";
import { fetchLeaderboard } from "@/lib/db";
import type { DictKey } from "@/lib/i18n";
import { weeklyLeaderboard, type LeaderRow } from "@/lib/spots";

function levelKey(level: string): DictKey {
  if (level === "master") return "level.master";
  if (level === "explorer") return "level.explorer";
  return "level.traveler";
}

export default function LeaderboardPage() {
  const { lang, t } = useLang();
  const { user } = useAuth();
  const [tab, setTab] = useState<"weekly" | "all">("weekly");
  const [rows, setRows] = useState<LeaderRow[] | null>(null);
  const [isSample, setIsSample] = useState(false);

  useEffect(() => {
    let alive = true;
    setRows(null);

    fetchLeaderboard(tab, user?.id)
      .then((data) => {
        if (!alive) return;
        if (data && data.length > 0) {
          setRows(data);
          setIsSample(false);
          return;
        }
        setRows(
          weeklyLeaderboard.map((row) =>
            tab === "all"
              ? {
                  ...row,
                  score: Math.round(row.score * 4.3),
                  solved: Math.round(row.solved * 4.1),
                }
              : row
          )
        );
        setIsSample(true);
      })
      .catch(() => {
        if (!alive) return;
        setRows(weeklyLeaderboard);
        setIsSample(true);
      });

    return () => {
      alive = false;
    };
  }, [tab, user?.id]);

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

          {rows === null ? (
            <p className="px-3.5 py-6 text-center text-[12px] text-ink-soft/70">{t("rank.loading")}</p>
          ) : rows.length === 0 ? (
            <p className="px-3.5 py-6 text-center text-[12px] text-ink-soft/70">{t("rank.empty")}</p>
          ) : (
            <ul>
              {rows.map((row) => (
                <li
                  key={`${row.rank}-${row.name}`}
                  className={`flex items-center gap-3 border-b border-line/50 px-3.5 py-2.5 last:border-0 ${
                    row.isMe ? "bg-brand-soft/60" : ""
                  }`}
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
                        {row.isMe ? (
                          <span className="ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                            {t("rank.me")}
                          </span>
                        ) : null}
                      </span>
                      <span className="block text-[10px] text-ink-soft/70">
                        {t(levelKey(row.level))}
                      </span>
                    </span>
                  </div>
                  <span className="w-16 text-right text-[12.5px] font-extrabold text-ink">
                    {row.score.toLocaleString()}
                  </span>
                  <span className="w-10 text-right text-[11.5px] text-ink-soft">
                    {row.solved > 0 ? row.solved : "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/60 p-3.5">
          <TrophyIcon className="h-5 w-5 shrink-0 text-brand" />
          <p className="text-[11.5px] leading-relaxed text-brand/90">
            {isSample ? t("rank.sample") : t("rank.soon")}
          </p>
        </div>

        {/* 기록이 적어도 화면이 비어 보이지 않도록, 규칙과 티어 설명을 서버에서 함께 렌더한다. */}
        <section className="mt-4 space-y-2.5">
          {rankingNotes.map((note, i) => (
            <article key={i} className="rounded-2xl bg-white p-4 ring-1 ring-line/70">
              <h2 className="text-[13px] font-extrabold text-ink">{note.title[lang]}</h2>
              <div className="mt-1.5 space-y-1.5">
                {note.body.map((line, j) => (
                  <p key={j} className="text-[12px] leading-[1.75] text-ink-soft">
                    {line[lang]}
                  </p>
                ))}
              </div>
            </article>
          ))}
          <div className="flex flex-wrap gap-1.5">
            <Link
              href="/how-to-play"
              className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
            >
              {t("footer.howToPlay")}
            </Link>
            <Link
              href="/spots"
              className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
            >
              {t("footer.spots")}
            </Link>
            <Link
              href="/faq"
              className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
            >
              {t("footer.faq")}
            </Link>
          </div>
        </section>

        <SiteFooter />
      </main>
      <BottomDock />
    </>
  );
}
