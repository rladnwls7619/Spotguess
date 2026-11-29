"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { CameraIcon, ChevronRightIcon, PinIcon } from "./icons";
import { deleteMySpot, fetchMyGuesses, fetchMySpots, type MyGuess, type MySpot } from "@/lib/db";
import type { DictKey } from "@/lib/i18n";

type ListTab = "spots" | "guesses";

/**
 * 프로필 하단 아카이브 — 내가 올린 사진 / 내가 푼 문제.
 * RLS 로 본인 행만 내려오므로 별도 권한 처리는 필요 없다.
 */
export default function ProfileLists({
  userId,
  onChanged,
}: {
  userId: string;
  onChanged?: () => void;
}) {
  const { lang, t } = useLang();

  const [tab, setTab] = useState<ListTab>("spots");
  const [spots, setSpots] = useState<MySpot[]>([]);
  const [guesses, setGuesses] = useState<MyGuess[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; key: DictKey } | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    setLoading(true);
    setFailed(false);

    Promise.all([fetchMySpots(userId), fetchMyGuesses(userId)])
      .then(([nextSpots, nextGuesses]) => {
        if (!alive) return;
        setSpots(nextSpots);
        setGuesses(nextGuesses);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setFailed(true);
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [userId, reloadTick]);

  const reload = useCallback(() => setReloadTick((value) => value + 1), []);

  async function handleDelete(spot: MySpot) {
    if (deletingId) return;
    setDeletingId(spot.id);
    setNotice(null);
    const result = await deleteMySpot(spot.id, userId, spot.image);
    setDeletingId(null);
    setConfirmId(null);

    if (result.ok) {
      setSpots((current) => current.filter((item) => item.id !== spot.id));
      // 풀이 기록은 DB 에서 cascade 로 지워지므로 화면에서도 같이 정리한다.
      setGuesses((current) => current.filter((item) => item.spotId !== spot.id));
      setNotice({ kind: "ok", key: "profile.deleted" });
      onChanged?.();
    } else {
      setNotice({ kind: "error", key: "profile.deleteFailed" });
    }
  }

  function timeAgo(minutes: number): string {
    if (minutes < 60) return t("feed.minutesAgo", { n: minutes });
    if (minutes < 1440) return t("feed.hoursAgo", { n: Math.floor(minutes / 60) });
    return t("profile.daysAgo", { n: Math.floor(minutes / 1440) });
  }

  function titleOf(item: { title: { ko: string; en: string } }): string {
    return item.title[lang] || item.title.ko || item.title.en || "—";
  }

  const tabs: { key: ListTab; label: string; count: number }[] = [
    { key: "spots", label: t("profile.tabSpots"), count: spots.length },
    { key: "guesses", label: t("profile.tabGuesses"), count: guesses.length },
  ];

  return (
    <section className="mt-3 rounded-2xl bg-white p-3 ring-1 ring-line/70">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-canvas p-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key);
              setConfirmId(null);
              setNotice(null);
            }}
            aria-pressed={tab === item.key}
            className={`truncate rounded-xl px-1 py-2 text-[12.5px] font-bold transition ${
              tab === item.key ? "bg-white text-brand shadow-sm" : "text-ink-soft"
            }`}
          >
            {item.label} ({item.count})
          </button>
        ))}
      </div>

      {notice ? (
        <p
          className={`mt-2 rounded-xl px-3 py-2 text-[11.5px] font-semibold ${
            notice.kind === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
          }`}
        >
          {t(notice.key)}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-2 space-y-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-[68px] animate-pulse rounded-2xl bg-canvas" />
          ))}
          <p className="sr-only">{t("profile.listLoading")}</p>
        </div>
      ) : failed ? (
        <div className="mt-2 rounded-2xl bg-rose-50 px-3 py-3 text-center">
          <p className="text-[11.5px] font-semibold leading-relaxed text-rose-600">
            {t("profile.listError")}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-2 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-rose-600"
          >
            {t("profile.retry")}
          </button>
        </div>
      ) : tab === "spots" ? (
        spots.length === 0 ? (
          <EmptyState
            title={t("profile.emptySpotsTitle")}
            desc={t("profile.emptySpotsDesc")}
            cta={t("profile.emptySpotsCta")}
            href="/upload"
            icon={<CameraIcon className="h-5 w-5" />}
          />
        ) : (
          <ul className="mt-2 space-y-2">
            {spots.map((spot) => (
              <li
                key={spot.id}
                className="rounded-2xl border border-line/70 bg-white p-2 transition"
              >
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/play/${spot.id}`}
                    className="flex min-w-0 flex-1 items-center gap-2.5"
                  >
                    <Thumb src={spot.image} alt={titleOf(spot)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-ink">{titleOf(spot)}</p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-soft/80">
                        {t("profile.spotMeta", {
                          plays: t("feed.plays", { n: spot.playCount.toLocaleString() }),
                          time: timeAgo(spot.minutesAgo),
                        })}
                      </p>
                      <p className="mt-0.5 truncate text-[10.5px] text-ink-soft/60">
                        {t(`diff.${spot.difficulty}`)}
                      </p>
                    </div>
                  </Link>

                  {confirmId === spot.id ? (
                    <div className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => void handleDelete(spot)}
                        disabled={deletingId === spot.id}
                        className="rounded-full bg-rose-500 px-2.5 py-1 text-[10.5px] font-bold text-white disabled:opacity-60"
                      >
                        {deletingId === spot.id ? t("profile.deleting") : t("profile.deleteYes")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="rounded-full border border-line px-2.5 py-1 text-[10.5px] font-bold text-ink-soft"
                      >
                        {t("profile.deleteCancel")}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        setConfirmId(spot.id);
                      }}
                      className="shrink-0 rounded-full border border-line px-2.5 py-1.5 text-[10.5px] font-bold text-ink-soft/80 transition active:scale-[0.97]"
                    >
                      {t("profile.delete")}
                    </button>
                  )}
                </div>

                {confirmId === spot.id ? (
                  <p className="mt-1.5 rounded-xl bg-rose-50 px-2.5 py-1.5 text-[10.5px] font-semibold leading-relaxed text-rose-600">
                    {t("profile.deleteConfirm")} {t("profile.deleteConfirmDesc")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )
      ) : guesses.length === 0 ? (
        <EmptyState
          title={t("profile.emptyGuessesTitle")}
          desc={t("profile.emptyGuessesDesc")}
          cta={t("profile.emptyGuessesCta")}
          href="/"
          icon={<PinIcon className="h-5 w-5" />}
        />
      ) : (
        <ul className="mt-2 space-y-2">
          {guesses.map((guess) => (
            <li key={guess.spotId}>
              <Link
                href={`/play/${guess.spotId}`}
                className="flex items-center gap-2.5 rounded-2xl border border-line/70 bg-white p-2 transition active:scale-[0.99]"
              >
                <Thumb src={guess.image} alt={titleOf(guess)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink">{titleOf(guess)}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-ink-soft/80">
                    <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-bold text-brand">
                      {guess.mode === "map" ? t("demo.map") : t("demo.light")}
                    </span>
                    <span className="font-bold text-ink">+{guess.score.toLocaleString()}P</span>
                    {guess.mode === "map" && guess.distanceKm !== null ? (
                      <span>{formatKm(guess.distanceKm, t("common.m"), t("common.km"))}</span>
                    ) : null}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        guess.isCorrect
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-canvas text-ink-soft/70"
                      }`}
                    >
                      {guess.isCorrect ? t("profile.correctTag") : t("profile.wrongTag")}
                    </span>
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] text-ink-soft/60">
                    {t("profile.solvedAt", { time: timeAgo(guess.minutesAgo) })}
                  </p>
                </div>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-ink-soft/40" strokeWidth={2.2} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Thumb({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-canvas">
      {src ? (
        <Image src={src} alt={alt} fill sizes="56px" className="object-cover" />
      ) : null}
    </span>
  );
}

function EmptyState({
  title,
  desc,
  cta,
  href,
  icon,
}: {
  title: string;
  desc: string;
  cta: string;
  href: string;
  icon: ReactNode;
}) {
  return (
    <div className="mt-2 rounded-2xl bg-canvas/70 px-4 py-6 text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand shadow-sm">
        {icon}
      </span>
      <p className="mt-2.5 text-[13px] font-extrabold text-ink">{title}</p>
      <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft/80">{desc}</p>
      <Link
        href={href}
        className="mt-3 inline-flex items-center gap-1 rounded-full bg-brand px-4 py-2 text-[12px] font-bold text-white shadow-sm shadow-brand/25 transition active:scale-[0.97]"
      >
        {cta}
        <ChevronRightIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
      </Link>
    </div>
  );
}

/** 0.4km / 850m 처럼 거리 표기 (1km 미만은 m) */
function formatKm(km: number, meterUnit: string, kmUnit: string): string {
  if (km < 1) return `${Math.round(km * 1000).toLocaleString()}${meterUnit}`;
  return `${km.toFixed(1)}${kmUnit}`;
}
