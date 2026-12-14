import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import { LangProvider } from "@/components/LangProvider";
import ServiceWorker from "@/components/ServiceWorker";
import { siteUrl } from "@/lib/site";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "SpotGuess — 사진으로 떠나는 위치 추리 게임",
    template: "%s · SpotGuess",
  },
  description:
    "사진 한 장으로 세계를 여행하세요. 4지선다 라이트 모드와 지도 핀 고수 모드로 위치를 맞히고 랭킹을 올리는 위치 추리 소셜 게임.",
  applicationName: "SpotGuess",
  manifest: "/manifest.json",
  // 공유 카드(og-image)는 app/opengraph-image.tsx, /play/[id] 는 같은 폴더의 라우트가 만든다.
  openGraph: {
    type: "website",
    siteName: "SpotGuess",
    locale: "ko_KR",
    url: siteUrl(),
    title: "SpotGuess — 당신의 눈썰미, 몇 티어일까요?",
    description:
      "이 사진, 어디일까요? 4지선다 100P · 지도 핀 1,000P. 한 장의 사진으로 친구와 붙어 보세요.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SpotGuess — 당신의 눈썰미, 몇 티어일까요?",
    description:
      "이 사진, 어디일까요? 4지선다 100P · 지도 핀 1,000P. 한 장의 사진으로 친구와 붙어 보세요.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SpotGuess",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
  // 네이버 서치어드바이저 소유 확인용 (루트 / 의 <head>에 meta 태그로 출력)
  verification: {
    other: {
      "naver-site-verification": "5d20b7c534ab05bfe74044370019e686441d121a",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#3b2bd6",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-dvh bg-[#e9eaf3] text-ink antialiased">
        <LangProvider>
          <AuthProvider>
            <div className="relative mx-auto min-h-dvh w-full max-w-[480px] bg-canvas shadow-[0_0_60px_rgba(20,20,43,0.10)]">
              {children}
            </div>
          </AuthProvider>
        </LangProvider>
        <ServiceWorker />
        <Analytics />
      </body>
    </html>
  );
}
