import { ContactSection } from "@/components/user/ContactSection";
import { AboutSection } from "@/components/user/main/AboutSection";
// import { HeroSection } from "@/components/user/main/HeroSection";
import { HeroVideoSection } from "@/components/user/main/HeroVideoSection";
import { PartnershipSection } from "@/components/user/main/PartnershipSection";
import { ProcessSection } from "@/components/user/main/ProcessSection";
import { TechnicianSection } from "@/components/user/main/TechnicianSection";
import { WorksSection } from "@/components/user/main/WorksSection";
// import { getHeroCopy, getSitePhotos } from "@/lib/site";

// 메인 페이지 (Figma 페이지별 디자인 > desktop-main 145:3)
// 히어로 비교 중(고객사 선택 대기): 사진 히어로로 되돌리려면 이 파일의 주석을 풀고 HeroVideoSection을 지운 뒤,
// Header.tsx의 HOME_OVERLAY를 true로 바꿉니다.
export default async function HomePage() {
  // const [photos, copy] = await Promise.all([getSitePhotos("hero"), getHeroCopy()]);
  return (
    <main id="main">
      {/* <HeroSection slides={photos.map(({ src }) => src)} copy={copy} /> */}
      <HeroVideoSection />
      <TechnicianSection />
      <AboutSection />
      <PartnershipSection />
      <ProcessSection />
      <WorksSection />
      <ContactSection />
    </main>
  );
}
