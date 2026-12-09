"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";

/**
 * 홈 화면 아래의 안내 링크 묶음.
 * 문제 카드만 있는 화면에 읽을거리로 이어지는 내부 링크를 만들어 준다.
 */
export default function HomeGuide() {
  const { t } = useLang();

  const items = [
    { href: "/spots", label: t("home.guideSpots") },
    { href: "/how-to-play", label: t("home.guideHow") },
    { href: "/about", label: t("home.guideAbout") },
    { href: "/faq", label: t("home.guideFaq") },
  ];

  return (
    <section className="rounded-2xl bg-white p-4 ring-1 ring-line/70">
      <h2 className="text-[14px] font-extrabold text-ink">{t("home.guideTitle")}</h2>
      <p className="mt-0.5 text-[11px] text-ink-soft/75">{t("home.guideSub")}</p>
      <ul className="mt-2.5 space-y-1.5">
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2.5 text-[12px] font-semibold text-ink ring-1 ring-line/60"
            >
              <span className="min-w-0">{label}</span>
              <span aria-hidden="true" className="shrink-0 text-brand">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
