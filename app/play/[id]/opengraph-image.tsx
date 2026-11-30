import { ImageResponse } from "next/og";
import { ChallengeOgCard } from "@/components/OgCard";
import { fetchSpotById } from "@/lib/db";
import { clampTitle, loadOgFont, OG_FONT } from "@/lib/og";
import { absoluteUrl } from "@/lib/site";
import { getSpot } from "@/lib/spots";

export const runtime = "nodejs";
export const alt = "SpotGuess — 이 사진, 어디일까요?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 문제 링크(/play/[id])를 카카오톡·X·디스코드·iMessage 에 붙였을 때 뜨는 썸네일.
 * 사진은 샘플 문제면 public/spots, DB 문제면 Supabase Storage 의 절대 URL 을 쓴다.
 * (정답·좌표는 절대 넣지 않는다 — 링크만 받은 사람도 직접 풀어야 한다.)
 */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const spot = getSpot(id) ?? (await fetchSpotById(id).catch(() => null));

  const font = await loadOgFont();
  const title = spot ? clampTitle(spot.title.ko, 42) : "이 사진, 어디였을까요?";
  const image = spot?.image ? absoluteUrl(spot.image) : null;

  return new ImageResponse(<ChallengeOgCard title={title} image={image} />, {
    ...size,
    fonts: [{ ...OG_FONT, data: font }],
  });
}
