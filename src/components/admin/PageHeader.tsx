/**
 * 관리자 화면 제목 — Figma 'Page Header'
 *   <PageHeader title="대시보드" description="…" actions={<Button …>문의 추가</Button>} />
 */
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  /** 제목 위 경로. 기본: 관리자 / {title} */
  path?: string;
  /** 제목 옆 배지 */
  badge?: ReactNode;
  /** 오른쪽 버튼 */
  actions?: ReactNode;
}

export function PageHeader({ title, description, path = title, badge, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="text-caption text-gray-600">관리자 / {path}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-heading-4">{title}</h2>
          {badge}
        </div>
        {description && <p className="text-gray-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
