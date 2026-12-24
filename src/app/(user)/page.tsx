import { ContactSection } from "@/components/user/ContactSection";
import { AboutSection } from "@/components/user/main/AboutSection";
import { HeroSection } from "@/components/user/main/HeroSection";
import { PartnershipSection } from "@/components/user/main/PartnershipSection";
import { ProcessSection } from "@/components/user/main/ProcessSection";
import { WorksSection } from "@/components/user/main/WorksSection";

/** 최신 작업 사례를 바로 반영하도록 요청할 때마다 그립니다. */
export const dynamic = "force-dynamic";

// 메인 페이지 (Figma 페이지별 디자인 > desktop-main 145:3)
export default function HomePage() {
  return (
    <main id="main">
      <HeroSection />
      <AboutSection />
      <PartnershipSection />
      <ProcessSection />
      <WorksSection />
      <ContactSection />
    </main>
  );
}
