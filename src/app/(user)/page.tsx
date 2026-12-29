import { ContactSection } from "@/components/user/ContactSection";
import { AboutSection } from "@/components/user/main/AboutSection";
import { HeroSection } from "@/components/user/main/HeroSection";
import { PartnershipSection } from "@/components/user/main/PartnershipSection";
import { ProcessSection } from "@/components/user/main/ProcessSection";
import { TechnicianSection } from "@/components/user/main/TechnicianSection";
import { WorksSection } from "@/components/user/main/WorksSection";
import { getHeroCopy, getSitePhotos } from "@/lib/site";

// 메인 페이지 (Figma 페이지별 디자인 > desktop-main 145:3)
export default async function HomePage() {
  const [photos, copy] = await Promise.all([getSitePhotos("hero"), getHeroCopy()]);
  return (
    <main id="main">
      <HeroSection slides={photos.map(({ src }) => src)} copy={copy} />
      <TechnicianSection />
      <AboutSection />
      <PartnershipSection />
      <ProcessSection />
      <WorksSection />
      <ContactSection />
    </main>
  );
}
