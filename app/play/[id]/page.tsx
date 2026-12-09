import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import BottomDock from "@/components/BottomDock";
import PlayClient from "@/components/PlayClient";
import SpotBrief from "@/components/SpotBrief";
import SiteFooter from "@/components/SiteFooter";
import { fetchSpotById } from "@/lib/db";
import { getSpot, type Spot } from "@/lib/spots";
import { siteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ id: string }> };

/**
 * 문제를 서버에서 먼저 찾는다.
 *  - 샘플 문제는 lib/spots 에서 바로, DB 문제는 Supabase 에서 한 번.
 *  - 없으면 notFound() 로 진짜 HTTP 404 를 돌려준다(예전엔 200 + 안내 문구였다).
 */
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
      robots: { index: false, follow: false },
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
  const spot = await loadSpot(id);
  if (!spot) notFound();

  return (
    <>
      <Header back />
      <PlayClient id={id} initialSpot={spot} />
      {/* 크롤러와 처음 온 사람이 읽을 수 있는 문제 소개 (정답은 넣지 않는다) */}
      <SpotBrief spot={spot} />
      <div className="px-4 pb-[96px]">
        <SiteFooter />
      </div>
      <BottomDock />
    </>
  );
}
