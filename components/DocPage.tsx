"use client";

import Link from "next/link";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";
import { useLang } from "@/components/LangProvider";
import type { Doc, DocBlock } from "@/lib/content";
import type { DictKey } from "@/lib/i18n";

const guideLinks: { href: string; key: DictKey }[] = [
  { href: "/about", key: "footer.about" },
  { href: "/how-to-play", key: "footer.howToPlay" },
  { href: "/spots", key: "footer.spots" },
  { href: "/faq", key: "footer.faq" },
];

/**
 * 안내 문서(소개·게임 방법·약관·문의) 공통 화면.
 *
 * - 본문은 서버에서도 렌더되는 정적 문장이라 크롤러가 읽을 수 있다.
 * - 광고는 이 화면에만 붙인다(BottomDock withAd) — 읽을 글이 있는 화면이기 때문.
 */
export default function DocPage({ doc }: { doc: Doc }) {
  const { lang, t } = useLang();
  const showToc = doc.sections.length >= 4;

  return (
    <>
      <Header />
      <main className="px-4 pb-[188px] pt-4">
        <nav aria-label={t("footer.guideTitle")} className="flex flex-wrap gap-1.5">
          {guideLinks.map(({ href, key }) => {
            const active = `/${doc.slug}` === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  active
                    ? "bg-brand text-white"
                    : "bg-white text-ink-soft ring-1 ring-line hover:text-brand"
                }`}
              >
                {t(key)}
              </Link>
            );
          })}
        </nav>

        <h1 className="mt-4 text-[22px] font-extrabold leading-tight text-ink">
          {doc.title[lang]}
        </h1>
        <p className="mt-1 text-[12.5px] font-semibold text-brand/80">{doc.subtitle[lang]}</p>
        {doc.updated ? (
          <p className="mt-1 text-[11px] font-medium text-ink-soft/60">{doc.updated[lang]}</p>
        ) : null}

        <div className="mt-3 space-y-2 rounded-2xl bg-white p-4 ring-1 ring-line/70">
          {doc.intro.map((paragraph, i) => (
            <p key={i} className="text-[12.5px] leading-[1.8] text-ink-soft">
              {paragraph[lang]}
            </p>
          ))}
        </div>

        {showToc ? (
          <nav
            aria-label={lang === "ko" ? "목차" : "Contents"}
            className="mt-3 rounded-2xl bg-brand-soft/60 p-3.5 ring-1 ring-brand/10"
          >
            <ol className="space-y-1">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-[11.5px] font-semibold text-brand/90 underline underline-offset-2"
                  >
                    {section.heading[lang]}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <div className="mt-4 space-y-3">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-20 rounded-2xl bg-white p-4 ring-1 ring-line/70"
            >
              <h2 className="text-[14px] font-extrabold text-ink">{section.heading[lang]}</h2>
              <div className="mt-2 space-y-2">
                {section.blocks.map((block, i) => (
                  <Block key={i} block={block} lang={lang} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <SiteFooter />
      </main>
      <BottomDock withAd />
    </>
  );
}

function Block({ block, lang }: { block: DocBlock; lang: "ko" | "en" }) {
  switch (block.kind) {
    case "p":
      return <p className="text-[12.5px] leading-[1.8] text-ink-soft">{block.text[lang]}</p>;
    case "h3":
      return (
        <h3 className="pt-1 text-[12.5px] font-extrabold text-brand">{block.text[lang]}</h3>
      );
    case "ul":
      return (
        <ul className="space-y-1.5">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-2 text-[12.5px] leading-[1.75] text-ink-soft">
              <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand/60" />
              <span>{item[lang]}</span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="space-y-1.5">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-2 text-[12.5px] leading-[1.75] text-ink-soft">
              <span className="mt-[1px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[9.5px] font-extrabold text-brand">
                {i + 1}
              </span>
              <span>{item[lang]}</span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="space-y-1.5">
          <div className="overflow-x-auto rounded-xl ring-1 ring-line/70">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="bg-canvas">
                  {block.head.map((cell, i) => (
                    <th key={i} className="whitespace-nowrap px-2.5 py-1.5 font-extrabold text-ink">
                      {cell[lang]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="border-t border-line/60">
                    {row.map((cell, c) => (
                      <td
                        key={c}
                        className={`px-2.5 py-1.5 ${c === 0 ? "font-bold text-ink" : "text-ink-soft"}`}
                      >
                        {cell[lang]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.note ? (
            <p className="text-[11px] leading-relaxed text-ink-soft/80">{block.note[lang]}</p>
          ) : null}
        </div>
      );
    case "note":
      return (
        <p className="rounded-xl bg-brand-soft/70 px-3 py-2 text-[11.5px] font-semibold leading-relaxed text-brand/90">
          {block.text[lang]}
        </p>
      );
    default:
      return null;
  }
}
