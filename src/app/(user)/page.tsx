import { AboutSection } from "@/components/user/main/AboutSection";
import { ContactSection } from "@/components/user/main/ContactSection";
import { HeroSection } from "@/components/user/main/HeroSection";
import { PartnershipSection } from "@/components/user/main/PartnershipSection";
import { ProcessSection } from "@/components/user/main/ProcessSection";
import { WorksSection } from "@/components/user/main/WorksSection";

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
