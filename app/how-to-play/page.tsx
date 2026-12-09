import type { Metadata } from "next";
import DocPage from "@/components/DocPage";
import { howToPlayDoc } from "@/lib/content";

export const metadata: Metadata = {
  title: "게임 방법과 점수 계산",
  description:
    "SpotGuess의 규칙과 점수 계산법을 정리했습니다. 라이트 4지선다 100점, 고수 지도 핀 최대 1,000점, 거리별 감점표, 티어 기준, 사진에서 단서를 읽는 법까지.",
  alternates: { canonical: "/how-to-play" },
  openGraph: {
    title: "SpotGuess 게임 방법과 점수 계산",
    description: "라이트 4지선다 100점 · 고수 지도 핀 1,000점. 거리별 감점표와 단서 읽는 법.",
    url: "/how-to-play",
  },
};

export default function HowToPlayPage() {
  return <DocPage doc={howToPlayDoc} />;
}
