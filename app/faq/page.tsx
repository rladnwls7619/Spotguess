import type { Metadata } from "next";
import FaqPage from "@/components/FaqPage";
import { faqItems } from "@/lib/content";

export const metadata: Metadata = {
  title: "자주 묻는 질문",
  description:
    "SpotGuess 자주 묻는 질문 14가지: 무료 여부, 로그인 없이 플레이, 정답 공개 시점, 사진 EXIF 제거, 문제·계정 삭제, 사진 저작권, 신고, 랭킹 초기화, 광고와 쿠키.",
  alternates: { canonical: "/faq" },
  openGraph: { title: "SpotGuess 자주 묻는 질문", url: "/faq" },
};

/** FAQ 구조화 데이터 (검색 결과에 질문·답이 노출되도록) */
function FaqJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q.ko,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a.map((paragraph) => paragraph.ko).join(" "),
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      // 서버에서 만든 고정 문자열이라 위험한 입력이 없다.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function FaqRoute() {
  return (
    <>
      <FaqJsonLd />
      <FaqPage />
    </>
  );
}
