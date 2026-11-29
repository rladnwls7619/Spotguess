"use client";

import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import { useLang } from "@/components/LangProvider";
import { GlobeIcon, UserIcon } from "@/components/icons";

export default function ProfilePage() {
  const { lang, setLang, t } = useLang();

  const stats = [
    { label: t("profile.score"), value: "0" },
    { label: t("profile.level"), value: "—" },
    { label: t("profile.solved"), value: "0" },
    { label: t("profile.uploaded"), value: "0" },
  ];

  return (
    <>
      <Header />
      <main className="px-4 pb-[172px] pt-4">
        <h1 className="text-[20px] font-extrabold text-ink">{t("profile.title")}</h1>

        <div className="mt-3 flex items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-line/70">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-ink-soft">
            <UserIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="text-[14.5px] font-extrabold text-ink">{t("profile.guest")}</p>
            <p className="mt-0.5 text-[11.5px] text-ink-soft/80">{t("profile.guestDesc")}</p>
          </div>
          <button
            type="button"
            className="ml-auto shrink-0 rounded-full bg-ink px-3.5 py-2 text-[12px] font-bold text-white"
          >
            {t("header.login")}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white p-3.5 ring-1 ring-line/70">
              <p className="text-[11px] font-semibold text-ink-soft/80">{stat.label}</p>
              <p className="mt-1 text-[20px] font-black text-ink">{stat.value}</p>
            </div>
          ))}
        </div>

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

        <p className="mt-3 text-center text-[11px] text-ink-soft/60">{t("profile.soon")}</p>
      </main>
      <BottomDock />
    </>
  );
}
