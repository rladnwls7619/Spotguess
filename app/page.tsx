import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ModeDemo from "@/components/ModeDemo";
import HomeFeed from "@/components/HomeFeed";
import BottomDock from "@/components/BottomDock";
import SiteFooter from "@/components/SiteFooter";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="space-y-4 px-4 pb-[172px] pt-4">
        <Hero />
        <ModeDemo />
        <HomeFeed />
        <SiteFooter />
      </main>
      <BottomDock />
    </>
  );
}
