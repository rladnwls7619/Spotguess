"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useAuth } from "@/components/AuthProvider";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useLang } from "@/components/LangProvider";
import MapBoard from "@/components/MapBoard";
import { CameraIcon, LocateIcon, PinIcon, ShieldIcon, UploadIcon } from "@/components/icons";
import type { LatLng } from "@/lib/geo";
import type { DictKey } from "@/lib/i18n";
import { readGpsFromFile } from "@/lib/exif";
import { prepareJpeg } from "@/lib/image";
import { insertSpot, uploadSpotImage } from "@/lib/db";
import { generateRandomChoices } from "@/lib/placePool";
import type { Difficulty } from "@/lib/spots";
import type { GeoHint } from "@/lib/geoHint";

type ChoiceDraft = { ko: string; en: string };
type ChoiceMode = "auto" | "manual";
type GeoStatus = "idle" | "loading" | "ok" | "fail";

const EMPTY_CHOICES: ChoiceDraft[] = [
  { ko: "", en: "" },
  { ko: "", en: "" },
  { ko: "", en: "" },
  { ko: "", en: "" },
];
const LETTERS = ["A", "B", "C", "D"];

const GENERATE_DELAY_MS = 300;
const GEOCODE_DELAY_MS = 600;

function inputErrorKey(message: string, fallback: DictKey): DictKey {
  const text = message.toLowerCase();
  if (text.includes("bucket") || text.includes("not found")) return "upload.bucketMissing";
  if (text.includes("permission") || text.includes("policy") || text.includes("unauthorized")) {
    return "upload.storageDenied";
  }
  if (text.includes("does not exist") || text.includes("schema cache")) return "upload.tableMissing";
  return fallback;
}

/** 국가 코드를 현재 언어의 국가 이름으로 (Intl 이 없으면 코드 그대로) */
function countryLabel(code: string | null, lang: "ko" | "en"): string {
  if (!code) return "";
  try {
    return new Intl.DisplayNames([lang === "ko" ? "ko-KR" : "en-US"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export default function UploadClient({ initialGeoHint }: { initialGeoHint: GeoHint }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const { configured, user, loading } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<{ blob: Blob; previewUrl: string } | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [gps, setGps] = useState<LatLng | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"found" | "none" | "error" | null>(null);
  const [picked, setPicked] = useState<LatLng | null>(null);
  /** '내 위치로' 버튼으로 잡은 지도 중심 (누를 때만 GPS 권한을 요청한다) */
  const [deviceCenter, setDeviceCenter] = useState<LatLng | null>(null);
  const [locateState, setLocateState] = useState<
    "idle" | "loading" | "ok" | "denied" | "failed" | "unsupported"
  >("idle");

  const [titleKo, setTitleKo] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [teaserKo, setTeaserKo] = useState("");
  const [teaserEn, setTeaserEn] = useState("");
  const [answerKo, setAnswerKo] = useState("");
  const [answerEn, setAnswerEn] = useState("");
  const [choices, setChoices] = useState<ChoiceDraft[]>(EMPTY_CHOICES);
  const [answerIndex, setAnswerIndex] = useState(0);
  const [choiceMode, setChoiceMode] = useState<ChoiceMode>("auto");
  const [genTick, setGenTick] = useState(0);
  const [generated, setGenerated] = useState(false);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; key: DictKey } | null>(null);

  // 역지오코딩으로 마지막에 자동으로 채운 값 (사용자가 고친 값은 덮어쓰지 않는다)
  const autoAnswerRef = useRef<{ ko: string; en: string }>({ ko: "", en: "" });
  const geoSeqRef = useRef(0);
  const genKeyRef = useRef("");

  // 접속 위치(IP)는 지도 기본 중심으로만 쓰고, GPS 권한은 '내 위치로'를 눌렀을 때만 요청한다.
  const visitorCenter: LatLng = { lat: initialGeoHint.lat, lng: initialGeoHint.lng };
  const visitorPlace =
    [initialGeoHint.city, countryLabel(initialGeoHint.country, lang)].filter(Boolean).join(", ") ||
    t("geo.unknownPlace");

  function handleLocate() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocateState("unsupported");
      return;
    }
    setLocateState("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setDeviceCenter({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocateState("ok");
      },
      (error) => {
        setLocateState(error.code === error.PERMISSION_DENIED ? "denied" : "failed");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.previewUrl);
    };
  }, [photo]);

  async function handleFile(file: File) {
    setPreparing(true);
    setMessage(null);
    setGpsStatus(null);
    try {
      const point = await readGpsFromFile(file);
      const prepared = await prepareJpeg(file);
      const previewUrl = URL.createObjectURL(prepared.blob);
      setPhoto((previous) => {
        if (previous) URL.revokeObjectURL(previous.previewUrl);
        return { blob: prepared.blob, previewUrl };
      });
      if (point) {
        setGps(point);
        setPicked(point);
        setGpsStatus("found");
      } else {
        setGps(null);
        setPicked(null);
        setGpsStatus("none");
      }
    } catch {
      setGpsStatus("error");
      setMessage({ kind: "error", key: "upload.decodeFailed" });
    } finally {
      setPreparing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  // 지도 핀 → OpenStreetMap Nominatim 으로 동네/명소 이름 자동 채우기 (실패하면 조용히 넘어간다)
  useEffect(() => {
    if (!picked) {
      setGeoStatus("idle");
      return;
    }

    const seq = geoSeqRef.current + 1;
    geoSeqRef.current = seq;
    const controller = new AbortController();
    setGeoStatus("loading");

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/reverse-geocode?lat=${picked.lat.toFixed(5)}&lng=${picked.lng.toFixed(5)}`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error("lookup_failed");
        const data = (await response.json()) as { ok?: boolean; ko?: string; en?: string };
        if (seq !== geoSeqRef.current) return;

        const ko = (data.ko ?? "").trim();
        if (!data.ok || !ko) {
          setGeoStatus("fail");
          return;
        }
        const en = (data.en ?? "").trim() || ko;

        const previousAuto = autoAnswerRef.current;
        autoAnswerRef.current = { ko, en };

        setAnswerKo((previous) => {
          const trimmed = previous.trim();
          if (!trimmed || trimmed === previousAuto.ko) return ko;
          return previous;
        });
        setAnswerEn((previous) => {
          const trimmed = previous.trim();
          if (!trimmed || trimmed === previousAuto.en) return en;
          return previous;
        });
        setGeoStatus("ok");
      } catch {
        if (seq === geoSeqRef.current) setGeoStatus("fail");
      }
    }, GEOCODE_DELAY_MS);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [picked]);

  // 자동 모드: 정답 이름/핀이 바뀌면 4지선다를 새로 만든다
  useEffect(() => {
    if (choiceMode !== "auto") return;

    const ko = answerKo.trim();
    if (!ko) {
      genKeyRef.current = "";
      setGenerated(false);
      setChoices(EMPTY_CHOICES);
      setAnswerIndex(0);
      return;
    }

    const en = answerEn.trim() || ko;
    const pointKey = picked ? `${picked.lat.toFixed(3)},${picked.lng.toFixed(3)}` : "-";
    const key = `auto|${ko}|${en}|${pointKey}|${genTick}`;
    if (key === genKeyRef.current) return;

    const timer = window.setTimeout(() => {
      genKeyRef.current = key;
      const result = generateRandomChoices(ko, en, picked?.lat ?? null, picked?.lng ?? null);
      setChoices(result.choices);
      setAnswerIndex(result.answerIndex);
      setGenerated(true);
    }, GENERATE_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [answerKo, answerEn, picked, choiceMode, genTick]);

  // 정답 이름은 항상 정답 보기와 같게 유지한다 (직접 수정 모드 포함)
  useEffect(() => {
    const ko = answerKo.trim();
    if (!ko) return;
    const en = answerEn.trim() || ko;
    setChoices((previous) => {
      const current = previous[answerIndex];
      if (!current || (current.ko === ko && current.en === en)) return previous;
      return previous.map((entry, index) => (index === answerIndex ? { ko, en } : entry));
    });
  }, [answerKo, answerEn, answerIndex]);

  function updateChoice(index: number, key: keyof ChoiceDraft, value: string) {
    setChoices((previous) =>
      previous.map((entry, i) => (i === index ? { ...entry, [key]: value } : entry))
    );
  }

  /** 직접 수정 모드에서 "정답" 위치를 바꿀 때는 두 보기를 맞바꿔 이름이 겹치지 않게 한다 */
  function chooseCorrect(index: number) {
    if (index === answerIndex) return;
    setChoices((previous) => {
      const next = [...previous];
      const target = next[index];
      next[index] = next[answerIndex];
      next[answerIndex] = target;
      return next;
    });
    setAnswerIndex(index);
  }

  function rerollChoices() {
    setChoiceMode("auto");
    setGenTick((value) => value + 1);
  }

  function toggleChoiceMode() {
    if (choiceMode === "auto") {
      setChoiceMode("manual");
      return;
    }
    setChoiceMode("auto");
    setGenTick((value) => value + 1);
  }

  async function handlePublish() {
    if (!user) {
      setMessage({ kind: "error", key: "upload.needLogin" });
      return;
    }
    if (!photo) {
      setMessage({ kind: "error", key: "upload.needPhoto" });
      return;
    }
    if (!picked) {
      setMessage({ kind: "error", key: "upload.needPin" });
      return;
    }
    if (!titleKo.trim() || !teaserKo.trim()) {
      setMessage({ kind: "error", key: "upload.needTitle" });
      return;
    }
    if (!answerKo.trim()) {
      setMessage({ kind: "error", key: "upload.needAnswerName" });
      return;
    }
    if (
      (choiceMode === "auto" && !generated) ||
      choices.length !== 4 ||
      choices.some((entry) => !entry.ko.trim())
    ) {
      setMessage({ kind: "error", key: "upload.needChoices" });
      return;
    }
    if (!agreed) {
      setMessage({ kind: "error", key: "upload.needPrivacy" });
      return;
    }

    setBusy(true);
    setMessage(null);

    try {
      const uploaded = await uploadSpotImage(user.id, photo.blob);
      if ("error" in uploaded) {
        setMessage({ kind: "error", key: inputErrorKey(uploaded.error, "upload.failed") });
        return;
      }

      const created = await insertSpot({
        authorId: user.id,
        imageUrl: uploaded.publicUrl,
        titleKo: titleKo.trim(),
        titleEn: titleEn.trim() || titleKo.trim(),
        teaserKo: teaserKo.trim(),
        teaserEn: teaserEn.trim() || teaserKo.trim(),
        answerNameKo: answerKo.trim(),
        answerNameEn: answerEn.trim() || answerKo.trim(),
        choices: choices.map((entry) => ({
          ko: entry.ko.trim(),
          en: entry.en.trim() || entry.ko.trim(),
        })),
        correctIndex: answerIndex,
        difficulty,
        answer: picked,
      });

      if ("error" in created) {
        setMessage({ kind: "error", key: inputErrorKey(created.error, "upload.tableMissing") });
        return;
      }

      router.push(`/play/${created.id}`);
    } catch {
      setMessage({ kind: "error", key: "upload.failed" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header />
      <main className="px-4 pb-[172px] pt-4">
        <h1 className="text-[20px] font-extrabold text-ink">{t("upload.title")}</h1>
        <p className="mt-1 text-[12.5px] text-ink-soft/80">{t("upload.sub")}</p>

        {!configured ? (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[12px] leading-relaxed text-amber-800">
            {t("auth.notConfigured")}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-4 space-y-3">
            <div className="h-44 animate-pulse rounded-3xl bg-white" />
            <div className="h-24 animate-pulse rounded-3xl bg-white" />
          </div>
        ) : !user ? (
          <div className="mt-4 rounded-3xl bg-white p-5 text-center ring-1 ring-line/70">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
              <UploadIcon className="h-6 w-6" />
            </span>
            <p className="mt-3 text-[13.5px] font-bold text-ink">{t("upload.loginRequired")}</p>
            <div className="mx-auto mt-3 max-w-[280px]">
              <GoogleSignInButton />
            </div>
            <Link
              href="/profile"
              className="mt-2 inline-flex rounded-2xl border border-line bg-white px-5 py-2.5 text-[12.5px] font-extrabold text-ink"
            >
              {t("upload.loginCta")}
            </Link>
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {/* 1. 사진 */}
            <section className="rounded-3xl bg-white p-3.5 ring-1 ring-line/70">
              <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
                <CameraIcon className="h-4 w-4 text-brand" />
                {t("upload.step1")}
              </p>

              {photo ? (
                <div className="mt-2">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl ring-1 ring-line/60">
                    {/* blob 미리보기 */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.previewUrl}
                      alt={t("upload.step1")}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 w-full rounded-xl border border-line bg-white py-2.5 text-[12px] font-bold text-ink-soft"
                  >
                    {t("upload.change")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={preparing}
                  className="mt-2 flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-brand/30 bg-brand-soft/40 py-8 text-brand disabled:opacity-60"
                >
                  <UploadIcon className="h-6 w-6" />
                  <span className="text-[13px] font-extrabold">
                    {preparing ? t("upload.reading") : t("upload.choose")}
                  </span>
                  <span className="text-[10.5px] font-semibold text-ink-soft/70">
                    {t("upload.exifNote")}
                  </span>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />

              {gpsStatus === "found" ? (
                <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-[11.5px] font-semibold text-emerald-700">
                  {t("upload.gpsFound")}
                </p>
              ) : gpsStatus === "none" ? (
                <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-[11.5px] font-semibold text-ink-soft">
                  {t("upload.gpsNone")}
                </p>
              ) : null}
            </section>

            {/* 2. 위치 */}
            <section className="rounded-3xl bg-white p-3.5 ring-1 ring-line/70">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
                  <PinIcon className="h-4 w-4 text-brand" />
                  {t("upload.answerLocation")}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLocate}
                    disabled={locateState === "loading"}
                    className="flex items-center gap-1 rounded-full border border-brand/30 bg-brand-soft px-2.5 py-1 text-[10.5px] font-bold text-brand transition disabled:opacity-60"
                  >
                    <LocateIcon className="h-3 w-3" strokeWidth={2.2} />
                    {locateState === "loading" ? t("geo.locating") : t("geo.locate")}
                  </button>
                  {picked ? (
                    <button
                      type="button"
                      onClick={() => setPicked(null)}
                      className="rounded-full bg-canvas px-2.5 py-1 text-[10.5px] font-bold text-ink-soft"
                    >
                      {t("map.reset")}
                    </button>
                  ) : null}
                </div>
              </div>
              <MapBoard
                picked={picked}
                onPick={setPicked}
                center={gps ?? deviceCenter ?? visitorCenter}
                zoom={9}
                centerZoom={gps || deviceCenter ? 13 : 9}
                label={t("upload.answerLocation")}
                className="mt-1.5 h-[220px] w-full"
              />
              <p className="mt-2 text-center text-[11px] text-ink-soft/80">{t("play.mapNote")}</p>
              {locateState === "ok" ? (
                <p className="mt-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-center text-[11px] font-semibold text-emerald-700">
                  {t("geo.moved")}
                </p>
              ) : locateState === "denied" ? (
                <p className="mt-1 rounded-lg bg-canvas px-2.5 py-1.5 text-center text-[11px] font-semibold text-ink-soft">
                  {t("geo.denied")}
                </p>
              ) : locateState === "failed" || locateState === "unsupported" ? (
                <p className="mt-1 rounded-lg bg-canvas px-2.5 py-1.5 text-center text-[11px] font-semibold text-ink-soft">
                  {t("geo.failed")}
                </p>
              ) : !gps && !deviceCenter && initialGeoHint.source === "ip" ? (
                <p className="mt-1 text-center text-[11px] text-ink-soft/70">
                  {t("geo.fromIp", { place: visitorPlace })}
                </p>
              ) : null}
            </section>

            {/* 3. 제목·힌트·정답 이름 */}
            <section className="rounded-3xl bg-white p-3.5 ring-1 ring-line/70">
              <p className="text-[12.5px] font-bold text-ink">{t("upload.titleLabel")}</p>
              <div className="mt-2 space-y-2">
                <input
                  value={titleKo}
                  onChange={(event) => setTitleKo(event.target.value)}
                  maxLength={60}
                  placeholder={t("upload.titleKo")}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
                <input
                  value={titleEn}
                  onChange={(event) => setTitleEn(event.target.value)}
                  maxLength={80}
                  placeholder={t("upload.titleEn")}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
              </div>

              <p className="mt-3 text-[12.5px] font-bold text-ink">{t("upload.hintLabel")}</p>
              <div className="mt-2 space-y-2">
                <input
                  value={teaserKo}
                  onChange={(event) => setTeaserKo(event.target.value)}
                  maxLength={80}
                  placeholder={t("upload.hintKo")}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
                <input
                  value={teaserEn}
                  onChange={(event) => setTeaserEn(event.target.value)}
                  maxLength={120}
                  placeholder={t("upload.hintEn")}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
                <p className="text-[10.5px] text-ink-soft/70">{t("upload.autoFill")}</p>
              </div>

              <p className="mt-3 text-[12.5px] font-bold text-ink">{t("upload.answerName")}</p>
              <div className="mt-2 space-y-2">
                <input
                  value={answerKo}
                  onChange={(event) => setAnswerKo(event.target.value)}
                  maxLength={60}
                  placeholder={t("upload.answerNameKo")}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
                <input
                  value={answerEn}
                  onChange={(event) => setAnswerEn(event.target.value)}
                  maxLength={80}
                  placeholder={t("upload.answerNameEn")}
                  className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
              </div>
              <p className="mt-1.5 text-[10.5px] text-ink-soft/70">{t("upload.answerAutoNote")}</p>

              {geoStatus === "loading" ? (
                <p className="mt-1.5 rounded-xl bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft">
                  {t("upload.geoLoading")}
                </p>
              ) : geoStatus === "ok" ? (
                <p className="mt-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
                  {t("upload.geoFilled")}
                </p>
              ) : geoStatus === "fail" ? (
                <p className="mt-1.5 rounded-xl bg-canvas px-3 py-2 text-[11px] font-semibold text-ink-soft">
                  {t("upload.geoFailed")}
                </p>
              ) : null}
            </section>

            {/* 4. 보기 (자동 생성 · 직접 수정) */}
            <section className="rounded-3xl bg-white p-3.5 ring-1 ring-line/70">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold text-ink">{t("upload.choices")}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-ink-soft/70">
                    {t("upload.choicesSub")}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[9.5px] font-extrabold ${
                    choiceMode === "auto" ? "bg-brand-soft text-brand" : "bg-canvas text-ink-soft"
                  }`}
                >
                  {choiceMode === "auto" ? t("upload.autoBadge") : t("upload.manualBadge")}
                </span>
              </div>

              {choiceMode === "auto" ? (
                generated ? (
                  <ul className="mt-2 space-y-1.5">
                    {choices.map((entry, index) => {
                      const isAnswer = answerIndex === index;
                      return (
                        <li
                          key={index}
                          className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 ${
                            isAnswer ? "border-brand bg-brand-soft/50" : "border-line bg-white"
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9.5px] font-extrabold ${
                              isAnswer ? "bg-brand text-white" : "bg-canvas text-ink-soft"
                            }`}
                          >
                            {LETTERS[index]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-bold text-ink">
                              {entry.ko}
                            </span>
                            {entry.en && entry.en !== entry.ko ? (
                              <span className="block truncate text-[10.5px] font-semibold text-ink-soft/70">
                                {entry.en}
                              </span>
                            ) : null}
                          </span>
                          {isAnswer ? (
                            <span className="shrink-0 rounded-full bg-brand px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                              {t("upload.answerMark")}
                            </span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 rounded-xl bg-canvas px-3 py-3 text-center text-[11.5px] font-semibold leading-relaxed text-ink-soft">
                    {t("upload.autoEmpty")}
                  </p>
                )
              ) : (
                <div className="mt-2 space-y-2">
                  {choices.map((entry, index) => (
                    <div
                      key={index}
                      className={`rounded-2xl border p-2.5 transition ${
                        answerIndex === index ? "border-brand bg-brand-soft/50" : "border-line"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink-soft">
                          <input
                            type="radio"
                            name="correct-choice"
                            checked={answerIndex === index}
                            onChange={() => chooseCorrect(index)}
                            className="h-3.5 w-3.5 accent-[#3B2BD6]"
                          />
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-extrabold ${
                              answerIndex === index ? "bg-brand text-white" : "bg-canvas text-ink-soft"
                            }`}
                          >
                            {LETTERS[index]}
                          </span>
                          <span className={answerIndex === index ? "text-brand" : ""}>
                            {answerIndex === index ? t("upload.answerMark") : t("upload.choice")}
                          </span>
                        </label>
                      </div>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        {/* 정답 보기는 위 "정답 지역 이름" 과 같은 값이므로 그 칸을 직접 고친다 */}
                        <input
                          value={answerIndex === index ? answerKo : entry.ko}
                          onChange={(event) =>
                            answerIndex === index
                              ? setAnswerKo(event.target.value)
                              : updateChoice(index, "ko", event.target.value)
                          }
                          maxLength={50}
                          placeholder={t("upload.choiceKo")}
                          className="w-full rounded-lg border border-line bg-white px-2.5 py-2 text-[12px] font-semibold text-ink outline-none focus:border-brand"
                        />
                        <input
                          value={answerIndex === index ? answerEn : entry.en}
                          onChange={(event) =>
                            answerIndex === index
                              ? setAnswerEn(event.target.value)
                              : updateChoice(index, "en", event.target.value)
                          }
                          maxLength={70}
                          placeholder={t("upload.choiceEn")}
                          className="w-full rounded-lg border border-line bg-white px-2.5 py-2 text-[12px] font-semibold text-ink outline-none focus:border-brand"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={rerollChoices}
                  className="rounded-xl bg-brand-soft py-2.5 text-[11.5px] font-extrabold text-brand"
                >
                  🎲 {t("upload.reroll")}
                </button>
                <button
                  type="button"
                  onClick={toggleChoiceMode}
                  className="rounded-xl border border-line bg-white py-2.5 text-[11.5px] font-bold text-ink-soft"
                >
                  {choiceMode === "auto"
                    ? `✏️ ${t("upload.editChoices")}`
                    : `✅ ${t("upload.backToAuto")}`}
                </button>
              </div>
              {choiceMode === "manual" ? (
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-soft/70">
                  {t("upload.editNote")}
                </p>
              ) : null}

              <p className="mt-3 text-[12.5px] font-bold text-ink">{t("upload.difficulty")}</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(["easy", "normal", "hard"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDifficulty(value)}
                    aria-pressed={difficulty === value}
                    className={`rounded-xl border py-2 text-[11.5px] font-bold transition ${
                      difficulty === value
                        ? "border-brand bg-brand-soft text-brand"
                        : "border-line bg-white text-ink-soft"
                    }`}
                  >
                    {t(`diff.${value}`)}
                  </button>
                ))}
              </div>
            </section>

            {/* 5. 확인 */}
            <section className="rounded-3xl border border-amber-200 bg-amber-50 p-3.5">
              <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-amber-800">
                <ShieldIcon className="h-4 w-4" strokeWidth={2.2} />
                {t("upload.warningTitle")}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800/85">
                {t("upload.warning")}
              </p>
              <label className="mt-2.5 flex items-start gap-2 text-[11.5px] font-semibold leading-relaxed text-amber-900">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#3B2BD6]"
                />
                {t("upload.privacy")}
              </label>
            </section>

            {message ? (
              <p
                className={`rounded-xl px-3 py-2.5 text-[11.5px] font-semibold leading-relaxed ${
                  message.kind === "ok"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-600"
                }`}
              >
                {t(message.key)}
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={busy || preparing || !configured}
              className="w-full rounded-2xl bg-brand py-3.5 text-[14px] font-extrabold text-white shadow-lg shadow-brand/25 transition disabled:bg-line disabled:text-ink-soft/70 disabled:shadow-none active:scale-[0.99]"
            >
              {busy ? t("upload.uploading") : t("upload.publish")}
            </button>
            <p className="text-center text-[10.5px] text-ink-soft/60">{t("upload.exifNote")}</p>
          </div>
        )}

        <SiteFooter />
      </main>
      <BottomDock />
    </>
  );
}
