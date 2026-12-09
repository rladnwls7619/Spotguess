import type { Metadata } from "next";
import DocPage from "@/components/DocPage";
import { aboutDoc } from "@/lib/content";

export const metadata: Metadata = {
  title: "SpotGuess 소개 — 사진으로 떠나는 위치 추리 게임",
  description:
    "SpotGuess는 사진 한 장을 보고 위치를 맞히는 무료 웹 게임입니다. 만든 사람, 만든 이유, 문제와 사진이 처리되는 방식, 앞으로의 계획을 정리했습니다.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "SpotGuess 소개",
    description: "사진 한 장으로 떠나는 위치 추리 게임. 누가, 왜 만들었는지.",
    url: "/about",
  },
};

export default function AboutPage() {
  return <DocPage doc={aboutDoc} />;
}
