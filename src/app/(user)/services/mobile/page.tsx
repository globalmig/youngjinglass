import type { Metadata } from "next";
import { ContactSection } from "@/components/user/ContactSection";
import { PageIntro } from "@/components/user/PageIntro";
import { SubTab } from "@/components/user/SubTab";
import { SubVisual } from "@/components/user/SubVisual";
import { ServiceAreaSection } from "@/components/user/services/mobile/ServiceAreaSection";
import { ROUTES, SERVICE_MENU } from "@/constants/routes";

export const metadata: Metadata = {
  title: "출장 서비스",
  description:
    "서울 · 인천 · 경기 수도권 전 지역으로 찾아가는 수입차 유리 출장 교환 서비스입니다. 출장 가능 지역과 작업 시 유의 사항을 안내합니다.",
};

// 출장 서비스 (Figma 페이지별 디자인 > desktop-trip 211:791)
export default function MobileServicePage() {
  return (
    <main id="main">
      <SubVisual
        image="/images/services/mobile-visual.webp"
        breadcrumb={["유리교환 서비스"]}
        title="유리교환 서비스"
        description="수입차 유리 교환의 기준, 영진안전유리가 만듭니다."
      />
      <SubTab label="유리교환 서비스" items={SERVICE_MENU} current={ROUTES.services.mobile} />
      <PageIntro
        eyebrow="ON-SITE SERVICE"
        title="수도권 전 지역 출장 서비스"
        description={[
          "고객님이 원하시는 곳에서 유리를 교환할 수 있습니다.",
          "수도권 전 지역 어디든 교환 장비를 싣고 찾아갑니다.",
        ]}
      />
      <ServiceAreaSection />
      <ContactSection />
    </main>
  );
}
