import type { Metadata } from "next";
import { ContactSection } from "@/components/user/ContactSection";
import { PageIntro } from "@/components/user/PageIntro";
import { SubTab } from "@/components/user/SubTab";
import { SubVisual } from "@/components/user/SubVisual";
import { AfterCareSection } from "@/components/user/services/replacement/AfterCareSection";
import { ProcessSection } from "@/components/user/services/replacement/ProcessSection";
import { StandardWorkSection } from "@/components/user/services/replacement/StandardWorkSection";
import { ROUTES, SERVICE_MENU } from "@/constants/routes";

export const metadata: Metadata = {
  title: "수입차 유리 교환",
  description:
    "수입차 유리 교환 절차 4단계와 7단계 표준 공정, 교환 후 주의사항을 안내합니다. 차종 · 연식에 맞는 정품 유리로 교환합니다.",
};

// 수입차 유리 교환 (Figma 페이지별 디자인 > desktop-exchange 202:645)
export default function ReplacementPage() {
  return (
    <main id="main">
      <SubVisual
        image="/images/services/replacement-visual.webp"
        breadcrumb={["유리교환 서비스"]}
        title="유리교환 서비스"
        description="수입차 유리 교환의 기준, 영진안전유리가 만듭니다."
      />
      <SubTab label="유리교환 서비스" items={SERVICE_MENU} current={ROUTES.services.replacement} />
      <PageIntro
        eyebrow="IMPORTED CAR GLASS"
        title={["차종에 맞는 정품 유리로", "처음 그대로 교환합니다"]}
        description="수입차 유리 90% 이상을 상시 보유해, 재고 확인 후 바로 작업 일정을 잡아 드립니다. 직수입 유통망으로 가격 부담은 낮추고, 차종 · 연식에 맞는 정품 유리를 기본으로 사용합니다."
      />
      <ProcessSection />
      <StandardWorkSection />
      <AfterCareSection />
      <ContactSection />
    </main>
  );
}
