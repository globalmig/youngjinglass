/** 고객지원 페이지 상단 — Figma 'Title' (현재 위치 + 큰 제목). 문의·FAQ·공지사항에서 씁니다. */
import { Breadcrumb } from "@/components/user/Breadcrumb";

export function SupportTitle({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-start gap-3 px-gutter pt-16 pb-12 md:pt-24 md:pb-16 lg:gap-4 lg:pt-38 lg:pb-24">
      <Breadcrumb items={[{ label: "고객지원" }, { label: title, current: true }]} />
      <h2 className="text-heading-1 text-gray-900">{title}</h2>
    </div>
  );
}
