"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import GoogleSignInButton from "./GoogleSignInButton";
import { useLang } from "./LangProvider";
import { ChevronRightIcon, ShareIcon, UsersIcon } from "./icons";
import MapBoard from "./MapBoard";
import {
  formatDistance,
  haversineKm,
  scoreFromDistance,
  LIGHT_MODE_POINTS,
  type LatLng,
} from "@/lib/geo";
import type { DictKey } from "@/lib/i18n";
import { getSpot, sampleSpots, type Spot } from "@/lib/spots";
import {
  fetchSpotById,
  previewGuess,
  submitGuess,
  type GuessOutcome,
} from "@/lib/db";
import { GUEST_FREE_PLAYS, readGuestPlays, recordGuestPlay } from "@/lib/guest";
import { buildShareCopy, tierFor } from "@/lib/share";

type Mode = "light" | "map";

type Outcome = GuessOutcome & {
  saved: boolean;
  preview: boolean;
  sample: boolean;
};

const LETTERS = ["A", "B", "C", "D"];

function errorKey(message: string): DictKey {
  const text = message.toLowerCase();
  if (text.includes("already_played")) return "play.alreadyPlayed";
  if (text.includes("auth_required") || text.includes("not authenticated") || text.includes("jwt")) {
    return "play.needLoginForDb";
  }
  if (text.includes("spot_not_found")) return "play.notFound";
  if (
    text.includes("does not exist") ||
    text.includes("schema cache") ||
    text.includes("could not find the function") ||
    text.includes("permission denied") ||
    text.includes("not_configured")
  ) {
    return "play.serverNotReady";
  }
  return "play.error";
}

export default function PlayClient({ id }: { id: string }) {
  const { lang, t } = useLang();
  const { user, refreshProfile } = useAuth();

  const [spot, setSpot] = useState<Spot | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "missing">("loading");
  const [mode, setMode] = useState<Mode>("light");
  const [choice, setChoice] = useState<number | null>(null);
  const [pin, setPin] = useState<LatLng | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [notice, setNotice] = useState<DictKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");
  const [guestPlays, setGuestPlays] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoadState("loading");
    setSpot(null);

    const local = getSpot(id);
    if (local) {
      setSpot(local);
      setLoadState("ready");
      return;
    }

    fetchSpotById(id)
      .then((row) => {
        if (!alive) return;
        if (row) {
          setSpot(row);
          setLoadState("ready");
        } else {
          setLoadState("missing");
        }
      })
      .catch(() => {
        if (alive) setLoadState("missing");
      });

    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    setMode("light");
    setChoice(null);
    setPin(null);
    setOutcome(null);
    setNotice(null);
    setSubmitting(false);
    setToast("");
    setGuestPlays(readGuestPlays());
  }, [id]);

  if (loadState === "loading") {
    return (
      <main className="px-4 pb-[168px] pt-4">
        <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-white" />
        <p className="mt-4 text-center text-[12px] text-ink-soft/70">{t("play.loading")}</p>
      </main>
    );
  }

  if (loadState === "missing" || !spot) {
    return (
      <main className="px-4 pb-[168px] pt-16 text-center">
        <p className="text-[15px] font-bold text-ink">{t("play.notFound")}</p>
        <Link
          href="/"
          className="mt-4 inline-flex rounded-2xl bg-brand px-5 py-3 text-[13px] font-extrabold text-white"
        >
          {t("play.home")}
        </Link>
      </main>
    );
  }

  const options = spot.choices[lang];
  const canSubmit = mode === "light" ? choice !== null : pin !== null;
  const localTarget = spot.answer;
  const nextSpot = getSpot(id)
    ? sampleSpots[(sampleSpots.findIndex((s) => s.id === id) + 1) % sampleSpots.length]
    : sampleSpots[0];

  // 비로그인 체험: 기본 2판까지 정답·점수 피드백을 주고, 그다음 판부터 가입을 유도한다.
  const guestRoundsLeft = Math.max(0, GUEST_FREE_PLAYS - guestPlays);
  const guestLocked = !user && guestRoundsLeft === 0;

  async function handleSubmit() {
    if (!spot || submitting || !canSubmit || guestLocked) return;
    setSubmitting(true);
    setNotice(null);

    const guessPin = mode === "map" ? pin : null;
    const guessChoice = mode === "light" ? choice : null;
    const dbMode: "choice" | "map" = mode === "light" ? "choice" : "map";

    try {
      if (spot.source === "sample") {
        const isCorrect = guessChoice === spot.correctIndex;
        const distanceKm =
          guessPin && localTarget ? haversineKm(guessPin, localTarget) : null;
        setOutcome({
          isCorrect: mode === "light" ? isCorrect : (distanceKm ?? Infinity) <= 0.15,
          distanceKm: mode === "map" ? distanceKm : null,
          score:
            mode === "light"
              ? isCorrect
                ? LIGHT_MODE_POINTS
                : 0
              : distanceKm === null
                ? 0
                : scoreFromDistance(distanceKm),
          answerName: localTarget ? localTarget.name : null,
          answerPoint: localTarget,
          saved: false,
          preview: false,
          sample: true,
        });
        if (!user) setGuestPlays(recordGuestPlay());
        return;
      }

      if (user) {
        const result = await submitGuess(spot.id, dbMode, guessChoice, guessPin);
        if (result.outcome) {
          setOutcome({ ...result.outcome, saved: true, preview: false, sample: false });
          await refreshProfile();
        } else {
          setNotice(errorKey(result.error ?? ""));
        }
        return;
      }

      const result = await previewGuess(spot.id, dbMode, guessChoice, guessPin);
      if (result.outcome) {
        const next = { ...result.outcome };
        // 체험 채점은 정답 이름을 서버가 내려주지 않는다.
        // 맞힌 경우에는 고른 보기가 곧 정답이므로 보기 문구로 정답을 보여 준다.
        if (!next.answerName && next.isCorrect && guessChoice !== null) {
          next.answerName = {
            ko: spot.choices.ko[guessChoice] ?? "",
            en: spot.choices.en[guessChoice] ?? "",
          };
        }
        setOutcome({ ...next, saved: false, preview: true, sample: false });
        setGuestPlays(recordGuestPlay());
      } else {
        const key = errorKey(result.error ?? "");
        setNotice(key === "play.error" ? "play.needLoginForDb" : key);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setChoice(null);
    setPin(null);
    setOutcome(null);
    setNotice(null);
  }

  async function shareResult() {
    if (!spot || !outcome) return;
    const url = `${window.location.origin}/play/${spot.id}`;
    const copy = buildShareCopy(
      {
        mode,
        isCorrect: outcome.isCorrect,
        score: outcome.score,
        distanceKm: outcome.distanceKm,
      },
      spot.title[lang],
      lang,
      url
    );

    // 1) 네이티브 공유 시트 (모바일에서 카톡·문자·X 로 바로 보내기)
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: copy.title, text: copy.text, url });
        return;
      } catch (error) {
        // 사용자가 공유 시트를 닫은 경우엔 아무것도 하지 않는다.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    // 2) 공유 시트가 없거나 실패한 경우 클립보드 복사
    try {
      await navigator.clipboard.writeText(copy.fullText);
      setToast(t("share.copied"));
    } catch {
      setToast(t("share.copyFailed"));
    }
  }

  return (
    <main className="pb-[168px]">
      <div className="px-4 pt-3">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl ring-1 ring-line/70">
          <Image
            src={spot.image}
            alt={spot.title[lang]}
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            priority
            className="object-cover"
          />
          <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-sm">
            {spot.source === "sample"
              ? t("feed.sample")
              : t("feed.plays", { n: spot.playCount.toLocaleString() })}
          </span>
        </div>

        <h1 className="mt-4 text-[19px] font-extrabold leading-snug text-ink">
          {t("play.question")}
        </h1>
        <p className="mt-1 text-[12.5px] text-ink-soft/80">{spot.title[lang]}</p>
        <p className="mt-0.5 text-[11.5px] text-ink-soft/60">{spot.teaser[lang]}</p>

        {!outcome && !notice ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("light")}
                aria-pressed={mode === "light"}
                className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                  mode === "light" ? "border-brand bg-brand-soft" : "border-line bg-white"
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
                      key={`${option}-${i}`}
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
                  className="h-[240px] w-full"
                />
                <p className="mt-2 text-center text-[11.5px] text-ink-soft/80">
                  {pin ? t("demo.mapHint") : t("play.mapNote")}
                </p>
                {!user && spot.source === "db" ? (
                  <p className="mt-1 text-center text-[11px] font-semibold text-brand/80">
                    {t("play.guestMapNote")}
                  </p>
                ) : null}
              </div>
            )}

            {guestLocked ? (
              <div className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-line/70 shadow-[0_3px_14px_rgba(20,20,43,0.05)]">
                <p className="text-[13.5px] font-extrabold text-ink">{t("guest.gateTitle")}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink-soft/90">
                  {t("guest.gateDesc")}
                </p>
                <div className="mt-3">
                  <GoogleSignInButton variant="compact" />
                </div>
                <div className="mt-2 flex gap-2">
                  <Link
                    href="/profile?tab=signup"
                    className="flex flex-1 items-center justify-center rounded-2xl bg-brand py-3 text-[13px] font-extrabold text-white"
                  >
                    {t("guest.signup")}
                  </Link>
                  <Link
                    href="/profile"
                    className="flex flex-1 items-center justify-center rounded-2xl border border-brand/30 bg-brand-soft py-3 text-[13px] font-extrabold text-brand"
                  >
                    {t("guest.login")}
                  </Link>
                </div>
                <Link
                  href="/"
                  className="mt-2 flex items-center justify-center py-1.5 text-[12px] font-bold text-ink-soft"
                >
                  {t("play.home")}
                </Link>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!canSubmit || submitting}
                  onClick={handleSubmit}
                  className="mt-4 w-full rounded-2xl bg-brand py-3.5 text-[14px] font-extrabold text-white shadow-lg shadow-brand/25 transition disabled:bg-line disabled:text-ink-soft/70 disabled:shadow-none active:scale-[0.99]"
                >
                  {submitting ? t("play.submitting") : t("play.submit")}
                </button>

                {!user ? (
                  <p className="mt-2 text-center text-[11px] text-ink-soft/70">
                    {t("guest.remaining", { n: guestRoundsLeft })} ·{" "}
                    <Link href="/profile" className="font-bold text-brand underline underline-offset-2">
                      {t("header.login")}
                    </Link>
                  </p>
                ) : null}
              </>
            )}
          </>
        ) : notice ? (
          <div className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-line/70">
            <p className="text-[13px] font-semibold leading-relaxed text-ink">{t(notice)}</p>
            <div className="mt-3 flex gap-2">
              {!user ? (
                <Link
                  href="/profile"
                  className="flex flex-1 items-center justify-center rounded-2xl bg-brand py-3 text-[13px] font-extrabold text-white"
                >
                  {t("play.loginCta")}
                </Link>
              ) : null}
              <Link
                href="/"
                className="flex flex-1 items-center justify-center rounded-2xl border border-line bg-white py-3 text-[13px] font-bold text-ink"
              >
                {t("play.home")}
              </Link>
            </div>
          </div>
        ) : outcome ? (
          <div className="mt-4 rounded-3xl bg-white p-4 ring-1 ring-line/70 shadow-[0_3px_14px_rgba(20,20,43,0.05)]">
            <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink-soft/70">
              {t("play.resultTitle")}
            </p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <p className="min-w-0 text-[13px] font-semibold leading-snug text-ink">
                {outcome.answerName
                  ? t("play.correctAnswer", { answer: outcome.answerName[lang] })
                  : t("play.answerHidden")}
              </p>
              <div className="shrink-0 text-right">
                <p className="text-[26px] font-black leading-none text-brand">
                  {outcome.score.toLocaleString()}
                  <span className="ml-0.5 text-[13px] font-extrabold text-brand/70">P</span>
                </p>
                <p className="mt-1 text-[10.5px] font-bold text-ink-soft/70">
                  {t(
                    tierFor({
                      mode,
                      isCorrect: outcome.isCorrect,
                      score: outcome.score,
                      distanceKm: outcome.distanceKm,
                    })
                  )}
                </p>
              </div>
            </div>

            {mode === "light" ? (
              <p className={`mt-1 text-[12px] font-semibold ${outcome.isCorrect ? "text-emerald-600" : "text-rose-500"}`}>
                {outcome.isCorrect ? t("play.correct") : t("play.wrong")}
              </p>
            ) : (
              <p className="mt-1 text-[12px] text-ink-soft">
                {t("play.distance", {
                  d: outcome.distanceKm === null ? "—" : formatDistance(outcome.distanceKm, lang),
                })}
              </p>
            )}

            <p
              className={`mt-2 rounded-xl px-2.5 py-2 text-[11.5px] font-semibold ${
                outcome.saved ? "bg-emerald-50 text-emerald-700" : "bg-brand-soft text-brand"
              }`}
            >
              {outcome.saved
                ? t("play.saved")
                : outcome.preview
                  ? t("play.previewNote")
                  : t("play.sampleNote")}
            </p>

            {mode === "map" && outcome.answerPoint ? (
              <MapBoard
                picked={pin}
                answer={outcome.answerPoint}
                revealed
                center={outcome.answerPoint}
                zoom={5}
                label={t("play.answerLabel")}
                className="mt-3 h-[200px] w-full"
              />
            ) : null}

            {!outcome.saved && !outcome.preview ? (
              <button
                type="button"
                onClick={reset}
                className="mt-3 w-full rounded-2xl border border-line bg-white py-2.5 text-[12.5px] font-bold text-ink"
              >
                {t("play.again")}
              </button>
            ) : null}

            {!user && !outcome.saved ? (
              <div className="mt-3 rounded-2xl border border-brand/25 bg-brand-soft p-3">
                <p className="text-[12px] font-extrabold text-brand">
                  {guestLocked ? t("guest.resultTitle") : t("guest.remaining", { n: guestRoundsLeft })}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
                  {guestLocked ? t("guest.gateDesc") : t("guest.lastRoundNote")}
                </p>
                <div className="mt-2">
                  <GoogleSignInButton variant="compact" />
                </div>
                <div className="mt-2 flex gap-2">
                  <Link
                    href="/profile?tab=signup"
                    className="flex flex-1 items-center justify-center rounded-xl bg-brand py-2.5 text-[12.5px] font-extrabold text-white"
                  >
                    {t("guest.signup")}
                  </Link>
                  <Link
                    href="/profile"
                    className="flex flex-1 items-center justify-center rounded-xl border border-brand/30 bg-white py-2.5 text-[12.5px] font-extrabold text-brand"
                  >
                    {t("guest.login")}
                  </Link>
                </div>
              </div>
            ) : null}

            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={shareResult}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-brand py-3 text-[13.5px] font-extrabold text-white shadow-lg shadow-brand/25 transition active:scale-[0.99]"
              >
                <ShareIcon className="h-4 w-4" strokeWidth={2.2} />
                {t("play.shareResult")}
              </button>
              <Link
                href={guestLocked ? "/" : `/play/${nextSpot.id}`}
                className="flex w-full items-center justify-center gap-1 rounded-2xl border border-line bg-white py-2.5 text-[12.5px] font-bold text-ink"
              >
                {guestLocked ? t("play.home") : t("play.next")}
                <ChevronRightIcon className="h-4 w-4" strokeWidth={2.4} />
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-ink-soft/60">
        <UsersIcon className="h-3.5 w-3.5" />
        {t("feed.by", { name: spot.uploader })}
      </p>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-[136px] z-50 flex justify-center px-6"
        >
          <p className="rounded-full bg-ink px-4 py-2.5 text-center text-[12.5px] font-semibold leading-snug text-white shadow-[0_10px_28px_rgba(20,20,43,0.32)]">
            {toast}
          </p>
        </div>
      ) : null}
    </main>
  );
}
