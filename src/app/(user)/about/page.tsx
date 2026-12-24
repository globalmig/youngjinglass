import type { Metadata } from "next";
import { ContactSection } from "@/components/user/ContactSection";
import { FacilitySection } from "@/components/user/about/FacilitySection";
import { OverviewSection } from "@/components/user/about/OverviewSection";

export const metadata: Metadata = {
  title: "회사소개",
  description:
    "1990년부터 수입자동차 유리 한 분야만을 걸어온 영진안전유리를 소개합니다. 400평 물류창고에 수입차 유리의 90% 이상을 상시 보유하고 있습니다.",
};

// 회사소개 (Figma 페이지별 디자인 > desktop-about 187:219)
export default function AboutPage() {
  return (
    <main id="main">
      <OverviewSection />
      <FacilitySection />
      <ContactSection />
    </main>
  );
}
