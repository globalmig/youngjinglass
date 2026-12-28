/** 게시물 관리 공통 머리 — Figma 'Page Header' + 'Section Tabs'. 오른쪽 버튼은 탭마다 다릅니다. */
import type { ReactNode } from "react";
import { PageHeader } from "@/components/admin/PageHeader";
import { SectionTabs } from "@/components/admin/SectionTabs";
import { ADMIN_ROUTES } from "@/constants/admin";

const TABS = [
  { label: "작업 사례", href: ADMIN_ROUTES.posts },
  { label: "공지사항", href: ADMIN_ROUTES.notices },
  { label: "FAQ", href: ADMIN_ROUTES.faq },
] as const;

export function PostsHeader({ tab, actions }: { tab: (typeof TABS)[number]["label"]; actions: ReactNode }) {
  return (
    <>
      <PageHeader
        title="게시물 관리"
        path={`게시물 관리 / ${tab}`}
        description="작업 사례·공지사항·FAQ를 탭으로 전환하며 등록하고 관리합니다."
        actions={actions}
      />
      <SectionTabs label="게시물 종류" tabs={TABS} current={tab} />
    </>
  );
}
