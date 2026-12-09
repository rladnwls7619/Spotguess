"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import ProfileLists from "@/components/ProfileLists";
import { useAuth } from "@/components/AuthProvider";
import { useLang } from "@/components/LangProvider";
import { GlobeIcon, UserIcon } from "@/components/icons";
import { fetchProfileStats } from "@/lib/db";
import type { DictKey } from "@/lib/i18n";

type AuthTab = "login" | "signup";

function authErrorKey(message: string): DictKey {
  const text = message.toLowerCase();
  if (text.includes("invalid login credentials")) return "auth.invalid";
  if (text.includes("email not confirmed")) return "auth.emailNotConfirmed";
  if (text.includes("already registered") || text.includes("already been registered")) {
    return "auth.emailTaken";
  }
  if (text.includes("password should be at least") || text.includes("weak password")) {
    return "auth.passwordShort";
  }
  if (text.includes("rate limit") || text.includes("too many")) return "auth.rateLimit";
  if (text.includes("not_configured")) return "auth.notConfigured";
  return "auth.genericError";
}

function levelKey(level: string): DictKey {
  if (level === "master") return "level.master";
  if (level === "explorer") return "level.explorer";
  return "level.traveler";
}

export default function ProfilePage() {
  const { lang, setLang, t } = useLang();
  const {
    configured,
    loading,
    user,
    profile,
    displayName,
    signIn,
    signUp,
    signOut,
    saveNickname,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; key: DictKey } | null>(null);

  const [stats, setStats] = useState({ solved: 0, uploaded: 0 });
  const [statsTick, setStatsTick] = useState(0);
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [nicknameMessage, setNicknameMessage] = useState<{ kind: "ok" | "error"; key: DictKey } | null>(null);

  useEffect(() => {
    if (!user) {
      setStats({ solved: 0, uploaded: 0 });
      return;
    }
    let alive = true;
    fetchProfileStats(user.id)
      .then((next) => {
        if (alive) setStats(next);
      })
      .catch(() => {
        /* 스키마가 없으면 0 으로 표시 */
      });
    return () => {
      alive = false;
    };
  }, [user, statsTick]);

  useEffect(() => {
    setNicknameDraft(profile?.nickname ?? "");
  }, [profile?.nickname]);

  // /profile?tab=signup 으로 들어오면 회원가입 탭으로 바로 연다 (비로그인 체험 후 가입 유도).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const requested = new URLSearchParams(window.location.search).get("tab");
    if (requested === "signup") setTab("signup");
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setMessage(null);

    if (!email.trim()) return;
    if (password.length < 6) {
      setMessage({ kind: "error", key: "auth.passwordShort" });
      return;
    }
    if (tab === "signup" && nickname.trim().length < 2) {
      setMessage({ kind: "error", key: "auth.nicknameShort" });
      return;
    }

    setBusy(true);
    try {
      if (tab === "login") {
        const result = await signIn(email.trim(), password);
        if (result.error) {
          setMessage({ kind: "error", key: authErrorKey(result.error) });
        } else {
          setPassword("");
        }
      } else {
        const result = await signUp(email.trim(), password, nickname.trim());
        if (result.error) {
          setMessage({ kind: "error", key: authErrorKey(result.error) });
        } else if (result.needsEmailConfirm) {
          setMessage({ kind: "ok", key: "auth.confirmSent" });
          setPassword("");
        } else {
          setPassword("");
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleNicknameSave() {
    const value = nicknameDraft.trim();
    if (value.length < 2) {
      setNicknameMessage({ kind: "error", key: "auth.nicknameShort" });
      return;
    }
    const result = await saveNickname(value);
    if (result.error) {
      const key = result.error.toLowerCase().includes("profiles_missing")
        ? "auth.schemaNeeded"
        : result.error.toLowerCase().includes("permission")
          ? "auth.schemaNeeded"
          : authErrorKey(result.error);
      setNicknameMessage({ kind: "error", key });
    } else {
      setNicknameMessage({ kind: "ok", key: "auth.nicknameSaved" });
    }
  }

  const score = profile?.score ?? 0;
  const level = profile?.level ?? "traveler";

  const statCards = [
    { label: t("profile.score"), value: score.toLocaleString() },
    { label: t("profile.level"), value: t(levelKey(level)) },
    { label: t("profile.solved"), value: stats.solved.toLocaleString() },
    { label: t("profile.uploaded"), value: stats.uploaded.toLocaleString() },
  ];

  return (
    <>
      <Header />
      <main className="px-4 pb-[172px] pt-4">
        <h1 className="text-[20px] font-extrabold text-ink">{t("profile.title")}</h1>

        {!configured ? (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[12px] leading-relaxed text-amber-800">
            {t("auth.notConfigured")}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-3 h-20 animate-pulse rounded-3xl bg-white" />
        ) : user ? (
          <>
            <div className="mt-3 flex items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-line/70">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-[17px] font-extrabold uppercase text-brand">
                {(displayName || "?").slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14.5px] font-extrabold text-ink">
                  {displayName || t("profile.noNickname")}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] text-ink-soft/80">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="ml-auto shrink-0 rounded-full border border-line px-3 py-1.5 text-[11.5px] font-bold text-ink-soft"
              >
                {t("auth.logout")}
              </button>
            </div>

            {!profile ? (
              <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                {t("auth.schemaNeeded")}
              </p>
            ) : null}

            <div className="mt-3 grid grid-cols-2 gap-2">
              {statCards.map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white p-3.5 ring-1 ring-line/70">
                  <p className="text-[11px] font-semibold text-ink-soft/80">{stat.label}</p>
                  <p className="mt-1 text-[20px] font-black text-ink">{stat.value}</p>
                </div>
              ))}
            </div>

            <ProfileLists userId={user.id} onChanged={() => setStatsTick((tick) => tick + 1)} />

            <div className="mt-3 rounded-2xl bg-white p-3.5 ring-1 ring-line/70">
              <p className="text-[12.5px] font-bold text-ink">{t("profile.nicknameEdit")}</p>
              <div className="mt-2 flex gap-2">
                <input
                  value={nicknameDraft}
                  onChange={(event) => setNicknameDraft(event.target.value)}
                  maxLength={20}
                  placeholder={t("auth.nicknameHint")}
                  className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                />
                <button
                  type="button"
                  onClick={() => void handleNicknameSave()}
                  className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-[12.5px] font-bold text-white"
                >
                  {t("auth.save")}
                </button>
              </div>
              {nicknameMessage ? (
                <p
                  className={`mt-2 text-[11.5px] font-semibold ${
                    nicknameMessage.kind === "ok" ? "text-emerald-600" : "text-rose-500"
                  }`}
                >
                  {t(nicknameMessage.key)}
                </p>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <div className="mt-3 rounded-3xl bg-white p-4 ring-1 ring-line/70">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-ink-soft">
                  <UserIcon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="text-[14.5px] font-extrabold text-ink">{t("profile.loginTitle")}</p>
                  <p className="mt-0.5 text-[11.5px] text-ink-soft/80">{t("profile.loginDesc")}</p>
                </div>
              </div>

              <div className="mt-4">
                <GoogleSignInButton />
                <p className="mt-2 text-center text-[11px] leading-relaxed text-ink-soft/70">
                  {t("auth.googleNote")}
                </p>
              </div>

              <div className="my-4 flex items-center gap-3 text-[11px] font-semibold text-ink-soft/60">
                <span className="h-px flex-1 bg-line" />
                {t("auth.orDivider")}
                <span className="h-px flex-1 bg-line" />
              </div>

              <div className="mt-0 grid grid-cols-2 gap-1 rounded-2xl bg-canvas p-1">
                {(["login", "signup"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setTab(value);
                      setMessage(null);
                    }}
                    aria-pressed={tab === value}
                    className={`rounded-xl py-2 text-[12.5px] font-bold transition ${
                      tab === value ? "bg-white text-brand shadow-sm" : "text-ink-soft"
                    }`}
                  >
                    {value === "login" ? t("auth.loginTab") : t("auth.signupTab")}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
                {tab === "signup" ? (
                  <label className="block">
                    <span className="text-[11.5px] font-bold text-ink-soft">{t("auth.nickname")}</span>
                    <input
                      value={nickname}
                      onChange={(event) => setNickname(event.target.value)}
                      maxLength={20}
                      autoComplete="nickname"
                      placeholder={t("auth.nicknameHint")}
                      className="mt-1 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                    />
                  </label>
                ) : null}

                <label className="block">
                  <span className="text-[11.5px] font-bold text-ink-soft">{t("auth.email")}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    required
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                  />
                </label>

                <label className="block">
                  <span className="text-[11.5px] font-bold text-ink-soft">{t("auth.password")}</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={tab === "login" ? "current-password" : "new-password"}
                    required
                    minLength={6}
                    placeholder={t("auth.passwordHint")}
                    className="mt-1 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-brand"
                  />
                </label>

                {message ? (
                  <p
                    className={`rounded-xl px-3 py-2 text-[11.5px] font-semibold leading-relaxed ${
                      message.kind === "ok"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {t(message.key)}
                    {message.key === "auth.confirmSent" ? ` ${t("auth.checkSpam")}` : ""}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={busy || !configured}
                  className="w-full rounded-2xl bg-brand py-3.5 text-[14px] font-extrabold text-white shadow-lg shadow-brand/25 transition disabled:bg-line disabled:text-ink-soft/70 disabled:shadow-none"
                >
                  {busy
                    ? t("common.working")
                    : tab === "login"
                      ? t("auth.loginBtn")
                      : t("auth.signupBtn")}
                </button>
              </form>

              {tab === "signup" ? (
                <p className="mt-2 text-center text-[11px] leading-relaxed text-ink-soft/70">
                  {t("auth.confirmSent")}
                </p>
              ) : null}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {statCards.map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white p-3.5 ring-1 ring-line/70">
                  <p className="text-[11px] font-semibold text-ink-soft/80">{stat.label}</p>
                  <p className="mt-1 text-[20px] font-black text-ink">{stat.value}</p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="mt-3 rounded-2xl bg-white p-3.5 ring-1 ring-line/70">
          <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
            <GlobeIcon className="h-4 w-4 text-brand" />
            {t("profile.langSetting")}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLang("ko")}
              aria-pressed={lang === "ko"}
              className={`rounded-xl border py-2.5 text-[12.5px] font-bold transition ${
                lang === "ko"
                  ? "border-brand bg-brand-soft text-brand"
                  : "border-line bg-white text-ink-soft"
              }`}
            >
              한국어
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`rounded-xl border py-2.5 text-[12.5px] font-bold transition ${
                lang === "en"
                  ? "border-brand bg-brand-soft text-brand"
                  : "border-line bg-white text-ink-soft"
              }`}
            >
              English
            </button>
          </div>
        </div>

        <SiteFooter />
      </main>
      <BottomDock />
    </>
  );
}
