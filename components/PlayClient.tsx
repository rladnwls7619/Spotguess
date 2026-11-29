"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "./LangProvider";
import { ChevronRightIcon, UsersIcon } from "./icons";
import MapBoard, { type MapPoint } from "./MapBoard";
import { formatDistance, mapPercentToKm, scoreFromDistance, LIGHT_MODE_POINTS } from "@/lib/geo";
import type { Spot } from "@/lib/spots";
import { useState } from "react";

type Mode = "light" | "map";

const LETTERS = ["A", "B", "C", "D"];

export default function PlayClient({ spot, nextId }: { spot: Spot; nextId: string }) {
  const { lang, t } = useLang();
  const [mode, setMode] = useState<Mode>("light");
  const [choice, setChoice] = useState<number | null>(null);
  const [pin, setPin] = useState<MapPoint | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const options = spot.choices[lang];
  const distanceKm = pin ? mapPercentToKm(pin, spot.demoPoint) : 0;
  const isCorrect = choice === spot.correctIndex;
  const points =
    mode === "light" ? (isCorrect ? LIGHT_MODE_POINTS : 0) : scoreFromDistance(distanceKm);
  const canSubmit = mode === "light" ? choice !== null : pin !== null;

  return (
    <main className="pb-[168px]">
      <div className="px-4 pt-3">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl ring-1 ring-line/70">
          <Image
            src={spot.image}
            alt={spot.teaser[lang]}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            priority
            className="object-cover"
          />
          <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-sm">
            {t("feed.plays", { n: spot.playCount.toLocaleString() })}
          </span>
        </div>

        <h1 className="mt-4 text-[19px] font-extrabold leading-snug text-ink">
          {t("play.question")}
        </h1>
        <p className="mt-1 text-[12.5px] text-ink-soft/80">{spot.teaser[lang]}</p>

        {!submitted ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("light")}
                aria-pressed={mode === "light"}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  mode === "light"
                    ? "border-brand bg-brand-soft"
                    : "border-line bg-white"
                }`}
              >
                <p className={`text-[12.5px] font-extrabold ${mode === "light" ? "text-brand" : "text-ink"}`}>
                  {t("demo.light")}
                </p>
                <p className="mt-0.5 text-[10.5px] leading-tight text-ink-soft/80">
                  {t("demo.lightMode")} · 100P
                </p>
              </button>
              <button
                type="button"
                onClick={() => setMode("map")}
                aria-pressed={mode === "map"}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  mode === "map" ? "border-brand bg-brand-soft" : "border-line bg-white"
                }`}
              >
                <p className={`text-[12.5px] font-extrabold ${mode === "map" ? "text-brand" : "text-ink"}`}>
                  {t("demo.map")}
                </p>
                <p className="mt-0.5 text-[10.5px] leading-tight text-ink-soft/80">
                  {t("demo.mapMode")} · 1,000P
                </p>
              </button>
            </div>

            {mode === "light" ? (
              <div className="mt-3 space-y-2">
                {options.map((option, i) => {
                  const picked = choice === i;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setChoice(i)}
                      className={`flex w-full items-center gap-2.5 rounded-2xl border px-3 py-3 text-left text-[13.5px] font-semibold transition ${
                        picked
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-line bg-white text-ink hover:border-brand/40"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${
                          picked ? "bg-brand text-white" : "bg-canvas text-ink-soft"
                        }`}
                      >
                        {LETTERS[i]}
                      </span>
                      {option}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-3">
                <MapBoard
                  picked={pin}
                  onPick={setPin}
                  label={t("play.emptyPin")}
                  className="h-[210px] w-full"
                />
                <p className="mt-2 text-center text-[11.5px] text-ink-soft/80">
                  {pin ? t("demo.mapHint") : t("demo.pickHint")}
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => setSubmitted(true)}
              className="mt-4 w-full rounded-2xl bg-brand py-3.5 text-[14px] font-extrabold text-white shadow-lg shadow-brand/25 transition disabled:bg-line disabled:text-ink-soft/70 disabled:shadow-none active:scale-[0.99]"
            >
              {t("play.submit")}
            </button>
          </>
        ) : (
          <div className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-line/70 shadow-[0_3px_14px_rgba(20,20,43,0.05)]">
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink-soft/70">
              {t("play.resultTitle")}
            </p>
            <div className="mt-2 flex items-end justify-between">
              <p className="text-[13px] font-semibold text-ink">
                {t("play.correctAnswer", { answer: spot.answer.name[lang] })}
              </p>
              <p className="text-[26px] font-black leading-none text-brand">
                {points.toLocaleString()}
                <span className="ml-0.5 text-[13px] font-extrabold text-brand/70">P</span>
              </p>
            </div>
            {mode === "map" ? (
              <p className="mt-1 text-[12px] text-ink-soft">
                {t("play.distance", { d: formatDistance(distanceKm, lang) })}
              </p>
            ) : (
              <p className={`mt-1 text-[12px] font-semibold ${isCorrect ? "text-emerald-600" : "text-rose-500"}`}>
                {isCorrect ? t("demo.correct") : t("play.emptyChoice")}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <Link
                href={`/play/${nextId}`}
                className="flex flex-1 items-center justify-center gap-1 rounded-2xl bg-brand py-3 text-[13px] font-extrabold text-white"
              >
                {t("play.next")}
                <ChevronRightIcon className="h-4 w-4" strokeWidth={2.4} />
              </Link>
              <button
                type="button"
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-white px-4 py-3 text-[13px] font-bold text-ink"
              >
                {t("play.share")}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-ink-soft/60">
        <UsersIcon className="h-3.5 w-3.5" />
        {t("feed.by", { name: spot.uploader })}
      </p>
    </main>
  );
}
