"use client";

import { useLang } from "./LangProvider";

/**
 * 하단 고정 배너 광고 자리.
 * AdSense 는 심사 통과 후 이 컨테이너 안에만 삽입한다 (전면/팝업 없음).
 */
export default function AdSlot() {
  const { t } = useLang();

  return (
    <div className="border-t border-dashed border-line bg-white/95 px-3 py-1.5 backdrop-blur-md">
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
