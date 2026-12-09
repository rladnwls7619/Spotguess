import type { Metadata } from "next";
import SpotsIndex from "@/components/SpotsIndex";
import { spotGuides } from "@/lib/spot-guides";

export const metadata: Metadata = {
  title: "명소 도감 — 사진 속 15곳의 이야기",
  description:
    "SpotGuess 기본 문제 15곳을 사진과 글로 소개합니다. 남산서울타워, 리스본 알파마, 에펠탑, 경복궁 근정전, 산토리니 오이아, 시드니 오페라하우스, 마추픽추, 콜로세움, 할슈타트, 감천문화마을, 성산일출봉, 첨성대, 후시미이나리, 타워브리지, 왓아룬.",
  alternates: { canonical: "/spots" },
  openGraph: {
    title: "SpotGuess 명소 도감",
    description: "사진 한 장에 담긴 15곳의 배경, 단서, 사진 출처.",
    url: "/spots",
  },
};

export default function SpotsPage() {
  return (
    <>
      <SpotsIndex />
      <script
        type="application/ld+json"
        // 서버에서 만든 고정 문자열이라 위험한 입력이 없다.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "SpotGuess 명소 도감",
            numberOfItems: spotGuides.length,
            itemListElement: spotGuides.map((guide, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: guide.name.ko,
              url: `https://spotguess.vercel.app/spots/${guide.id}`,
            })),
          }),
        }}
      />
    </>
  );
}
