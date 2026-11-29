"use client";

import { useLang } from "./LangProvider";
import { UsersIcon } from "./icons";

export default function Hero() {
  const { t } = useLang();

  return (
    <section className="relative overflow-hidden rounded-[26px] bg-[linear-gradient(150deg,#4B3BF0_0%,#3B2BD6_45%,#241A93_100%)] px-5 pb-4 pt-5 text-white shadow-[0_10px_30px_-12px_rgba(59,43,214,0.65)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent/25 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl"
      />

      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-bold text-white/90 ring-1 ring-inset ring-white/20">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        {t("hero.badge")}
      </span>

      <h1 className="mt-3 text-[27px] font-black leading-[1.22] tracking-tight">
        {t("hero.title1")}
        <br />
        {t("hero.title2")}
      </h1>
      <p className="mt-2 max-w-[260px] text-[12.5px] leading-relaxed text-white/75">
        {t("hero.sub")}
      </p>

      <div className="mt-4 flex items-center gap-2">
        <div className="flex -space-x-1.5">
          {["A", "M", "K"].map((initial, i) => (
            <span
              key={initial}
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#3B2BD6] text-[9px] font-extrabold text-ink ${
                ["bg-accent", "bg-white", "bg-[#F9C97C]"][i]
              }`}
            >
              {initial}
            </span>
          ))}
        </div>
        <p className="flex items-center gap-1 text-[11.5px] font-semibold text-white/80">
          <UsersIcon className="h-3.5 w-3.5" />
          {t("hero.players", { n: "1,284" })}
        </p>
      </div>
    </section>
  );
}
