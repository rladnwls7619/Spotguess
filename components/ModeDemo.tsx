"use client";

import { useMemo, useState } from "react";
import { useLang } from "./LangProvider";
import MapBoard, { type MapPoint } from "./MapBoard";
import { CheckIcon, PinIcon, XIcon } from "./icons";
import {
  LIGHT_MODE_POINTS,
  formatDistance,
  mapPercentToKm,
  scoreFromDistance,
} from "@/lib/geo";
import { sampleSpots } from "@/lib/spots";

type Mode = "light" | "map";

const LETTERS = ["A", "B", "C", "D"];

/**
 * 홈 화면의 "라이트 4지선다 / 고수 지도 핀" 체험 미리보기.
 * 실제 채점·기록은 /play/[id] 와 Supabase RPC(submit_guess)가 담당한다.
 */
export default function ModeDemo() {
  const { lang, t } = useLang();
  const spot = sampleSpots[0];
  const [mode, setMode] = useState<Mode>("light");
  const [choice, setChoice] = useState<number | null>(null);
  const [pin, setPin] = useState<MapPoint | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const options = spot.choices[lang];
  const correctIndex = spot.correctIndex;

  const distanceKm = useMemo(
    () => (pin ? mapPercentToKm(pin, spot.demoPoint) : 0),
    [pin, spot.demoPoint]
  );
  const mapPoints = scoreFromDistance(distanceKm);
  const isCorrect = choice === correctIndex;
  const points = mode === "light" ? (isCorrect ? LIGHT_MODE_POINTS : 0) : mapPoints;

  const canSubmit = mode === "light" ? choice !== null : pin !== null;

  function switchMode(next: Mode) {
    setMode(next);
    setSubmitted(false);
  }

  function reset() {
    setChoice(null);
    setPin(null);
    setSubmitted(false);
  }

  return (
    <section className="rounded-3xl bg-white p-3.5 ring-1 ring-line/70 shadow-[0_3px_14px_rgba(20,20,43,0.05)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-extrabold text-ink">{t("demo.title")}</h2>
          <p className="mt-0.5 text-[11.5px] text-ink-soft/80">{t("demo.sub")}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-canvas p-1">
        <button
          type="button"
          onClick={() => switchMode("light")}
          aria-pressed={mode === "light"}
          className={`flex flex-col items-center rounded-xl px-2 py-1.5 transition ${
            mode === "light" ? "bg-white shadow-sm ring-1 ring-line/60" : "text-ink-soft"
          }`}
        >
          <span className={`text-[12.5px] font-extrabold ${mode === "light" ? "text-brand" : ""}`}>
            {t("demo.light")}
          </span>
          <span className="text-[10.5px] text-ink-soft/80">{t("demo.lightMode")} · 100P</span>
        </button>
        <button
          type="button"
          onClick={() => switchMode("map")}
          aria-pressed={mode === "map"}
          className={`flex flex-col items-center rounded-xl px-2 py-1.5 transition ${
            mode === "map" ? "bg-white shadow-sm ring-1 ring-line/60" : "text-ink-soft"
          }`}
        >
          <span className={`text-[12.5px] font-extrabold ${mode === "map" ? "text-brand" : ""}`}>
            {t("demo.map")}
          </span>
          <span className="text-[10.5px] text-ink-soft/80">{t("demo.mapMode")} · 1,000P</span>
        </button>
      </div>

      <p className="mt-3 text-[11.5px] text-ink-soft/80">
        {mode === "light" ? t("demo.lightHint") : pin ? t("demo.mapHint") : t("demo.pickHint")}
      </p>

      {mode === "light" ? (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {options.map((option, i) => {
            const picked = choice === i;
            const showCorrect = submitted && i === correctIndex;
            const showWrong = submitted && picked && i !== correctIndex;
            return (
              <button
                key={option}
                type="button"
                disabled={submitted}
                onClick={() => setChoice(i)}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-left text-[12px] font-semibold transition ${
                  showCorrect
                    ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                    : showWrong
                      ? "border-rose-300 bg-rose-50 text-rose-600"
                      : picked
                        ? "border-brand bg-brand-soft text-brand"
                        : "border-line bg-white text-ink hover:border-brand/40"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold ${
                    picked || showCorrect
                      ? "bg-brand text-white"
                      : "bg-canvas text-ink-soft"
                  } ${showCorrect ? "bg-emerald-500" : ""}`}
                >
                  {LETTERS[i]}
                </span>
                <span className="truncate">{option}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <MapBoard
          picked={pin}
          onPick={submitted ? undefined : setPin}
          answer={spot.demoPoint}
          revealed={submitted}
          label={t("demo.mapHint")}
          className="mt-2 h-[152px] w-full"
        />
      )}

      {submitted ? (
        <div
          className={`mt-3 flex items-center justify-between rounded-2xl px-3 py-2.5 ${
            mode === "light"
              ? isCorrect
                ? "bg-emerald-50"
                : "bg-rose-50"
              : "bg-brand-soft"
          }`}
        >
          <div className="min-w-0">
            {mode === "light" ? (
              <p
                className={`flex items-center gap-1 text-[12.5px] font-bold ${
                  isCorrect ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {isCorrect ? (
                  <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.6} />
                ) : (
                  <XIcon className="h-3.5 w-3.5" strokeWidth={2.6} />
                )}
                {isCorrect
                  ? t("demo.correct")
                  : t("demo.wrong", { answer: spot.answer.name[lang] })}
              </p>
            ) : (
              <>
                <p className="flex items-center gap-1 text-[12.5px] font-bold text-brand">
                  <PinIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
                  {t("demo.distance", { d: formatDistance(distanceKm, lang) })}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-ink-soft">
                  {t("demo.answerTag")}: {spot.answer.name[lang]}
                </p>
              </>
            )}
          </div>
          <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[12.5px] font-extrabold text-brand shadow-sm">
            {t("demo.gotPoints", { n: points.toLocaleString() })}
          </span>
        </div>
      ) : null}

      <div className="mt-3 flex gap-2">
        {submitted ? (
          <button
            type="button"
            onClick={reset}
            className="flex-1 rounded-xl border border-line bg-white py-2.5 text-[12.5px] font-bold text-ink transition active:scale-[0.99]"
          >
            {t("demo.reset")}
          </button>
        ) : (
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => setSubmitted(true)}
            className="flex-1 rounded-xl bg-brand py-2.5 text-[12.5px] font-bold text-white shadow-sm shadow-brand/30 transition disabled:bg-line disabled:text-ink-soft/70 disabled:shadow-none active:scale-[0.99]"
          >
            {t("demo.submit")}
          </button>
        )}
      </div>
    </section>
  );
}
