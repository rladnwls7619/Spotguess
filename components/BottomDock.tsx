"use client";

import AdSlot from "./AdSlot";
import BottomNav from "./BottomNav";

/**
 * 하단 고정 영역: (콘텐츠 화면이면) 광고 배너 + 탭 내비게이션.
 *
 * withAd 는 "게시자 콘텐츠가 있는 화면"에서만 true 로 준다.
 * 로그인·업로드·프로필·플레이·랭킹·404 화면에서는 광고 영역과
 * 애드센스 로더 스크립트가 모두 렌더되지 않는다.
 */
export default function BottomDock({ withAd = false }: { withAd?: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <div className="pointer-events-auto w-full max-w-[480px] shadow-[0_-10px_30px_rgba(20,20,43,0.07)]">
        {withAd ? <AdSlot /> : null}
        <BottomNav />
      </div>
    </div>
  );
}
