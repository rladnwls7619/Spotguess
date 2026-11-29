"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { useLang } from "./LangProvider";
import { ChevronLeftIcon, PinIcon } from "./icons";

export default function Header({ back = false }: { back?: boolean }) {
  const { lang, setLang, t } = useLang();
  const { user, loading, displayName } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1.5">
          {back ? (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label={t("play.back")}
              className="-ml-2 flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition hover:bg-canvas"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
          ) : null}
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand text-white shadow-sm shadow-brand/30">
              <PinIcon className="h-[18px] w-[18px]" strokeWidth={2.1} />
            </span>
            <span className="truncate text-[17px] font-extrabold tracking-tight text-ink">
              Spot<span className="text-brand">Guess</span>
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="flex items-center rounded-full bg-canvas p-0.5 text-[12px] font-bold"
            role="group"
            aria-label={t("header.langLabel")}
          >
            <button
              type="button"
              onClick={() => setLang("ko")}
              aria-pressed={lang === "ko"}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === "ko" ? "bg-white text-brand shadow-sm" : "text-ink-soft"
              }`}
            >
              한
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === "en" ? "bg-white text-brand shadow-sm" : "text-ink-soft"
              }`}
            >
              EN
            </button>
          </div>

          {loading ? (
            <span className="h-7 w-14 animate-pulse rounded-full bg-canvas" aria-hidden="true" />
          ) : user ? (
            <Link
              href="/profile"
              className="flex max-w-[92px] items-center gap-1.5 rounded-full bg-brand-soft px-2 py-1 text-[12px] font-bold text-brand"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[9px] font-extrabold uppercase text-white">
                {(displayName || "?").slice(0, 1)}
              </span>
              <span className="truncate">{displayName || t("profile.member")}</span>
            </Link>
          ) : (
            <Link
              href="/profile"
              className="rounded-full bg-ink px-3 py-1.5 text-[12.5px] font-bold text-white transition hover:bg-ink/85"
            >
              {t("header.login")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
