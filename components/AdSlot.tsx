"use client";

import Script from "next/script";
import { useLang } from "./LangProvider";

/** 애드센스 게시자 ID — public/ads.txt 와 같은 값이어야 한다. */
const ADSENSE_CLIENT = "ca-pub-4403933447678778";

/**
 * 하단 고정 배너 광고 자리.
 *
 * 정책상 광고는 "게시자 콘텐츠가 있는 화면"에만 붙인다.
 * 그래서 이 컴포넌트는 BottomDock 의 withAd 로만, 즉 홈·안내·명소 도감처럼
 * 읽을 글이 있는 화면에서만 렌더된다. 로그인·업로드·플레이·랭킹·404 에는 넣지 않는다.
 * 로더 스크립트도 전역 <head> 가 아니라 이 자리에서만 불러온다.
 */
export default function AdSlot() {
  const { t } = useLang();

  return (
    <div className="border-t border-dashed border-line bg-white/95 px-3 py-1.5 backdrop-blur-md">
      <Script
        id="adsbygoogle-loader"
        async
        strategy="afterInteractive"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
        crossOrigin="anonymous"
      />
      <div
        id="ad-slot-bottom"
        data-ad-slot="bottom-banner"
        className="mx-auto flex h-[50px] max-w-[340px] items-center justify-center rounded-lg border border-dashed border-line bg-canvas/60"
        aria-label={t("ad.placeholder")}
      >
        <span className="text-[10.5px] font-medium tracking-wide text-ink-soft/60">
          {t("ad.label")} · 320×50
        </span>
      </div>
    </div>
  );
}
