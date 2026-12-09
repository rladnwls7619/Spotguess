import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * /robots.txt
 *
 * 애드센스 심사에서 문제가 된 화면(로그인·업로드)은 크롤링에서 제외하고,
 * 읽을 글이 있는 화면만 색인 대상으로 남긴다.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/profile", "/upload", "/api/"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
