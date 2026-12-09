import type { Metadata } from "next";
import DocPage from "@/components/DocPage";
import { CONTACT_EMAIL, contactDoc } from "@/lib/content";

export const metadata: Metadata = {
  title: "문의하기",
  description: `SpotGuess 문의 안내: 계정·데이터 삭제 요청, 문제·사진 신고, 오류 제보 방법과 처리 기간. 메일 ${CONTACT_EMAIL}`,
  alternates: { canonical: "/contact" },
  openGraph: { title: "SpotGuess 문의하기", url: "/contact" },
};

export default function ContactPage() {
  return <DocPage doc={contactDoc} />;
}
