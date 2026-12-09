import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ModeDemo from "@/components/ModeDemo";
import HomeFeed from "@/components/HomeFeed";
import HomeGuide from "@/components/HomeGuide";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="space-y-4 px-4 pb-[188px] pt-4">
        <Hero />
        <ModeDemo />
        <HomeFeed />
        <HomeGuide />
        <SiteFooter />
      </main>
      {/* 홈은 소개·문제 목록이 있는 화면이라 하단 광고를 허용한다 */}
      <BottomDock withAd />
    </>
  );
}
