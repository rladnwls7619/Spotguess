"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";
import { HomeIcon, TrophyIcon, UploadIcon, UserIcon } from "./icons";

const items = [
  { href: "/", key: "nav.home", Icon: HomeIcon },
  { href: "/upload", key: "nav.upload", Icon: UploadIcon },
  { href: "/leaderboard", key: "nav.rank", Icon: TrophyIcon },
  { href: "/profile", key: "nav.profile", Icon: UserIcon },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useLang();

  return (
    <nav className="border-t border-line/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <ul className="flex h-14 items-stretch">
        {items.map(({ href, key, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition ${
                  active ? "text-brand" : "text-ink-soft/70"
                }`}
              >
                <Icon className="h-[21px] w-[21px]" strokeWidth={active ? 2.1 : 1.7} />
                <span>{t(key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
