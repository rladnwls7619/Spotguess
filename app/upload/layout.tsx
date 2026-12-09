import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * 업로드 화면은 로그인·입력 화면이라 검색에 노출하지 않는다.
 * (애드센스 정책에서 '로그인 페이지'로 문제가 된 화면이기도 하다.)
 */
export const metadata: Metadata = {
  title: "사진 올리기",
  robots: { index: false, follow: false },
};

export default function UploadLayout({ children }: { children: ReactNode }) {
  return children;
}
