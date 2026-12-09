"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";
import type { DictKey } from "@/lib/i18n";

const links: { href: string; key: DictKey }[] = [
  { href: "/about", key: "footer.about" },
  { href: "/how-to-play", key: "footer.howToPlay" },
  { href: "/spots", key: "footer.spots" },
  { href: "/faq", key: "footer.faq" },
  { href: "/terms", key: "footer.terms" },
  { href: "/privacy", key: "footer.privacy" },
  { href: "/contact", key: "footer.contact" },
];

/**
 * 모든 화면 아래에 붙는 푸터.
 * 크롤러와 처음 방문한 사람이 안내 페이지로 이동할 수 있도록 링크를 모두 노출한다.
 */
export default function SiteFooter() {
  const { t } = useLang();

  return (
    <footer className="px-1 pb-1 pt-2 text-center text-[11px] font-semibold text-ink-soft/60">
      <nav aria-label={t("footer.guideTitle")}>
        <ul className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {links.map(({ href, key }) => (
            <li key={href}>
              <Link href={href} className="underline underline-offset-2">
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-2 text-[10.5px] font-medium text-ink-soft/50">
        SpotGuess · 2026
      </p>
    </footer>
  );
}
