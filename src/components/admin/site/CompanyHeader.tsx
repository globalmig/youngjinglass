/** 회사 정보 공통 머리 — Figma 'Page Header' + 'Section Tabs'. 오른쪽 버튼은 탭마다 다릅니다. */
import type { ReactNode } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { SectionTabs } from "@/components/admin/SectionTabs";
import { ADMIN_ROUTES } from "@/constants/admin";

const TABS = [
  { label: "기본 정보", href: ADMIN_ROUTES.company },
  { label: "시설 사진", href: ADMIN_ROUTES.facility },
] as const;

export function CompanyHeader({ tab, actions }: { tab: (typeof TABS)[number]["label"]; actions: ReactNode }) {
  return (
    <>
      <PageHeader
        title="회사 정보"
        path={`회사 정보 / ${tab}`}
        description="연락처·운영 시간·주소와 시설 사진을 고치면 홈페이지 전체에 반영됩니다."
        actions={actions}
      />
      <SectionTabs label="회사 정보 구분" tabs={TABS} current={tab} />
    </>
  );
}
