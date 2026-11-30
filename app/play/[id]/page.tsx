import type { Metadata } from "next";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import PlayClient from "@/components/PlayClient";
import { fetchSpotById } from "@/lib/db";
import { getSpot, type Spot } from "@/lib/spots";
import { siteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ id: string }> };

async function loadSpot(id: string): Promise<Spot | null> {
  const local = getSpot(id);
  if (local) return local;
  try {
    return await fetchSpotById(id);
  } catch {
    return null;
  }
}

/**
 * 공유 링크 미리보기(카카오톡·X·디스코드·iMessage).
 * og:image / twitter:image 는 같은 폴더의 opengraph-image.tsx 가 만들고,
 * 여기서는 제목·설명(경쟁 유발 문구)을 채운다. 정답은 절대 넣지 않는다.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const spot = await loadSpot(id);

  if (!spot) {
    return {
      title: "문제를 찾을 수 없어요",
      description: "SpotGuess 에서 다른 사진으로 도전해 보세요.",
      robots: { index: false, follow: false },
      alternates: { canonical: `/play/${id}` },
    };
  }

  const title = `${spot.title.ko} — 어디일까요?`;
  const description =
    "이 사진, 어디일까요? 4지선다 100P · 지도 핀 1,000P. 당신의 눈썰미는 몇 티어? 같은 사진으로 친구와 붙어 보세요.";

  return {
    title,
    description,
    alternates: { canonical: `/play/${id}` },
    openGraph: {
      type: "website",
      url: `${siteUrl()}/play/${id}`,
      siteName: "SpotGuess",
      locale: "ko_KR",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PlayPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <>
      <Header back />
      <PlayClient id={id} />
      <BottomDock />
    </>
  );
}
