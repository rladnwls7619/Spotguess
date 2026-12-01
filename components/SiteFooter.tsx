"use client";

import Link from "next/link";
import { useLang } from "./LangProvider";

export default function SiteFooter() {
  const { t } = useLang();

  return (
    <footer className="px-1 pb-1 text-center text-[11px] font-semibold text-ink-soft/60">
      <Link href="/privacy" className="underline underline-offset-2">
        {t("footer.privacy")}
      </Link>
      <span className="mx-1.5">·</span>
      <span>SpotGuess</span>
    </footer>
  );
}
