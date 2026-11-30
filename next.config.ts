import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // OG 썸네일 라우트가 런타임에 읽는 한글 폰트를 서버 번들에 포함한다.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/fonts/**"],
    "/play/[id]/opengraph-image": ["./assets/fonts/**"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
