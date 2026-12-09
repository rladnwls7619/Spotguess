"use client";

import Link from "next/link";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useLang } from "@/components/LangProvider";
import { CONTACT_EMAIL, faqItems } from "@/lib/content";

/**
 * 자주 묻는 질문.
 * 질문과 답을 모두 정적 문장으로 두어, 접지 않아도 크롤러가 읽을 수 있게 한다.
 */
export default function FaqPage() {
  const { lang } = useLang();
  const title = lang === "ko" ? "자주 묻는 질문" : "Frequently asked questions";
  const sub =
    lang === "ko"
      ? "계정, 사진, 점수, 광고에 대해 가장 많이 받은 질문 14가지"
      : "14 questions we get most about accounts, photos, scores and ads";
  const more =
    lang === "ko"
      ? "찾는 답이 없나요? 문의 페이지로 알려 주시면 답장드립니다."
      : "Didn't find your answer? Write to us from the contact page.";

  return (
    <>
      <Header />
      <main className="px-4 pb-[188px] pt-4">
        <nav aria-label="SpotGuess guide" className="flex flex-wrap gap-1.5">
          <Link
            href="/about"
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {lang === "ko" ? "소개" : "About"}
          </Link>
          <Link
            href="/how-to-play"
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {lang === "ko" ? "게임 방법" : "How to play"}
          </Link>
          <Link
            href="/spots"
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-line"
          >
            {lang === "ko" ? "명소 도감" : "Spot guide"}
          </Link>
          <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">
            FAQ
          </span>
        </nav>

        <h1 className="mt-4 text-[22px] font-extrabold leading-tight text-ink">{title}</h1>
        <p className="mt-1 text-[12.5px] font-semibold text-brand/80">{sub}</p>

        <div className="mt-4 space-y-2.5">
          {faqItems.map((item, i) => (
            <section key={i} className="rounded-2xl bg-white p-4 ring-1 ring-line/70">
              <h2 className="flex gap-2 text-[13px] font-extrabold leading-snug text-ink">
                <span aria-hidden="true" className="text-brand">
                  Q{i + 1}.
                </span>
                <span>{item.q[lang]}</span>
              </h2>
              <div className="mt-1.5 space-y-1.5 border-l-2 border-brand-soft pl-2.5">
                {item.a.map((paragraph, j) => (
                  <p key={j} className="text-[12px] leading-[1.75] text-ink-soft">
                    {paragraph[lang]}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-3 rounded-2xl bg-brand-soft/70 p-4 text-center ring-1 ring-brand/10">
          <p className="text-[12px] font-semibold leading-relaxed text-brand/90">{more}</p>
          <Link
            href="/contact"
            className="mt-2 inline-flex rounded-xl bg-brand px-4 py-2 text-[12.5px] font-extrabold text-white"
          >
            {lang === "ko" ? "문의하기" : "Contact"}
          </Link>
          <p className="mt-2 text-[11px] font-medium text-ink-soft/70">{CONTACT_EMAIL}</p>
        </div>

        <SiteFooter />
      </main>
      <BottomDock withAd />
    </>
  );
}
