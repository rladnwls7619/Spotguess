import { ImageResponse } from "next/og";
import { HomeOgCard } from "@/components/OgCard";
import { loadOgFont, OG_FONT } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "SpotGuess — 당신의 눈썰미, 몇 티어일까요?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** 홈(및 OG 이미지를 따로 두지 않은 페이지)의 기본 공유 카드 */
export default async function Image() {
  const font = await loadOgFont();
  return new ImageResponse(<HomeOgCard />, {
    ...size,
    fonts: [{ ...OG_FONT, data: font }],
  });
}
