import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SpotGuidePage from "@/components/SpotGuidePage";
import { getSpotGuide, spotGuides } from "@/lib/spot-guides";
import { siteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ id: string }> };

/** 샘플 명소는 모두 정적 페이지로 만든다 (빌드 시 생성 → 크롤러가 바로 읽는다). */
export function generateStaticParams() {
  return spotGuides.map((guide) => ({ id: guide.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const guide = getSpotGuide(id);

  if (!guide) {
    return {
      title: "명소를 찾을 수 없어요",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `${guide.name.ko} — 명소 도감`,
    description: `${guide.region.ko} · ${guide.tagline.ko} 사진에서 읽는 단서와 비슷한 명소와 구분하는 법, 사진 출처를 정리했습니다.`,
    alternates: { canonical: `/spots/${guide.id}` },
    openGraph: {
      title: `${guide.name.ko} — SpotGuess 명소 도감`,
      description: guide.tagline.ko,
      url: `${siteUrl()}/spots/${guide.id}`,
      siteName: "SpotGuess",
      locale: "ko_KR",
      type: "article",
    },
  };
}

export default async function SpotGuideRoute({ params }: PageProps) {
  const { id } = await params;
  const index = spotGuides.findIndex((guide) => guide.id === id);
  if (index < 0) notFound();

  const guide = spotGuides[index];
  const prev = spotGuides[(index - 1 + spotGuides.length) % spotGuides.length];
  const next = spotGuides[(index + 1) % spotGuides.length];

  return <SpotGuidePage guide={guide} prev={prev} next={next} />;
}
