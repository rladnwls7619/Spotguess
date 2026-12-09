import type { MetadataRoute } from "next";
import { spotGuides } from "@/lib/spot-guides";
import { siteUrl } from "@/lib/site";

/**
 * /sitemap.xml
 *
 * 색인할 가치가 있는 페이지만 넣는다.
 *  - 홈, 안내 문서(소개·게임 방법·FAQ·약관·개인정보·문의), 명소 도감과 15개 상세
 *  - 로그인·업로드·프로필(/profile, /upload)은 개인 화면이라 제외한다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();

  const staticPaths: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/spots", priority: 0.9, changeFrequency: "weekly" },
    { path: "/how-to-play", priority: 0.8, changeFrequency: "monthly" },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.7, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  ];

  return [
    ...staticPaths.map(({ path, priority, changeFrequency }) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    })),
    ...spotGuides.map((guide) => ({
      url: `${base}/spots/${guide.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
