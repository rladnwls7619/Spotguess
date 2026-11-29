"use client";

import { useEffect } from "react";

/** 프로덕션 빌드에서만 서비스 워커를 등록한다 (개발 중 캐시 간섭 방지). */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const timer = window.setTimeout(() => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* 설치형 앱 요건일 뿐, 실패해도 웹 사용에는 영향 없음 */
      });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
