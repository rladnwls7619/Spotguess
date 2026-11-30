/**
 * 배포 주소(절대 URL) 계산.
 * OG 메타데이터·썸네일은 메신저가 절대 URL을 요구하므로 한 곳에서 만든다.
 */
export const DEFAULT_SITE_URL = "https://spotguess.vercel.app";

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  return DEFAULT_SITE_URL;
}

/** 상대 경로 이미지(/spots/a.jpg)를 절대 URL로 바꾼다. 이미 절대 URL이면 그대로. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** 공유·canonical 에 쓰는 문제 URL */
export function playUrl(id: string, origin?: string): string {
  return `${(origin || siteUrl()).replace(/\/+$/, "")}/play/${id}`;
}
