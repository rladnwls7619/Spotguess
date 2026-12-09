import type { Metadata } from "next";
import DocPage from "@/components/DocPage";
import { termsDoc } from "@/lib/content";

export const metadata: Metadata = {
  title: "이용약관",
  description:
    "SpotGuess 이용약관: 계정, 이용자가 올린 콘텐츠의 권리, 금지 행위, 서비스 변경과 중단, 광고, 책임의 한계, 문의처.",
  alternates: { canonical: "/terms" },
  openGraph: { title: "SpotGuess 이용약관", url: "/terms" },
};

export default function TermsPage() {
  return <DocPage doc={termsDoc} />;
}
