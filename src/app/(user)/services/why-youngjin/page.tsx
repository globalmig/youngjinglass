import type { Metadata } from "next";
import { ContactSection } from "@/components/user/ContactSection";
import { PageIntro } from "@/components/user/PageIntro";
import { SubTab } from "@/components/user/SubTab";
import { SubVisual } from "@/components/user/SubVisual";
import { StatsSection } from "@/components/user/services/why/StatsSection";
import { StrengthsSection } from "@/components/user/services/why/StrengthsSection";
import { ROUTES, SERVICE_MENU } from "@/constants/routes";

export const metadata: Metadata = {
  title: "영진의 차별점",
  description:
    "35년간 수입자동차 유리 한 분야만 고집해 온 영진안전유리의 차별점. 공식 서비스센터 파트너십, 400평 물류창고의 상시 재고, 배상책임보험 보증을 소개합니다.",
};

// 영진의 차별점 (Figma 페이지별 디자인 > desktop-why 196:503)
export default function WhyYoungjinPage() {
  return (
    <main id="main">
      <SubVisual
        image="/images/services/why-visual.webp"
        breadcrumb={["유리교환 서비스"]}
        title="유리교환 서비스"
        description="수입차 유리 교환의 기준, 영진안전유리가 만듭니다."
      />
      <SubTab label="유리교환 서비스" items={SERVICE_MENU} current={ROUTES.services.why} />
      <PageIntro
        eyebrow="WHY YOUNGJIN"
        title={["시간이 증명하는", "독보적인 기술의 깊이"]}
        description="(주)영진안전유리는 1990년 ‘영진무역’으로 첫발을 내디딘 후, 2000년 법인 전환을 거쳐 현재까지 오직 수입자동차 유리 한 분야만을 고집해 왔습니다. 지난 35년 동안 축적된 수만 건의 케이스와 연구 노력은 국내 주요 수입차 딜러사들이 우리를 가장 신뢰하는 파트너로 선택하는 이유입니다."
      />
      <StatsSection />
      <StrengthsSection />
      <ContactSection />
    </main>
  );
}
