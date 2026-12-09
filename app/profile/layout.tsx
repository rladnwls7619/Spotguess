import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * 프로필은 로그인·개인 기록 화면이라 검색에 노출하지 않는다.
 * (애드센스 정책에서 '로그인 페이지/준비 중 화면'으로 문제가 된 화면이기도 하다.)
 */
export const metadata: Metadata = {
  title: "내 프로필",
  robots: { index: false, follow: false },
};

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
