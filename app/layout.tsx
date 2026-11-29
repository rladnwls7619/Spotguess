import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/components/AuthProvider";
import { LangProvider } from "@/components/LangProvider";
import ServiceWorker from "@/components/ServiceWorker";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SpotGuess — 사진으로 떠나는 위치 추리 게임",
    template: "%s · SpotGuess",
  },
  description:
    "사진 한 장으로 세계를 여행하세요. 4지선다 라이트 모드와 지도 핀 고수 모드로 위치를 맞히고 랭킹을 올리는 위치 추리 소셜 게임.",
  applicationName: "SpotGuess",
  manifest: "/manifest.json",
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
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4403933447678778"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-dvh bg-[#e9eaf3] text-ink antialiased">
        <LangProvider>
          <AuthProvider>
            <div className="relative mx-auto min-h-dvh w-full max-w-[480px] bg-canvas shadow-[0_0_60px_rgba(20,20,43,0.10)]">
              {children}
            </div>
          </AuthProvider>
        </LangProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
