"use client";

import AdSlot from "./AdSlot";
import BottomNav from "./BottomNav";

/** 하단 고정 영역: 광고 배너 + 탭 내비게이션 */
export default function BottomDock() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <div className="pointer-events-auto w-full max-w-[480px] shadow-[0_-10px_30px_rgba(20,20,43,0.07)]">
        <AdSlot />
        <BottomNav />
      </div>
    </div>
  );
}
