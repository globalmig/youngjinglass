/**
 * 현재 위치 경로 (밝은 배경) — Figma 'breadcrumb'
 *   <Breadcrumb items={[{ label: "작업 사례", href: ROUTES.works }]} />
 * 마지막 항목은 current로 현재 위치임을 표시합니다. 페이지가 없는 구역(고객지원)은 글자만 둡니다.
 */
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

interface BreadcrumbProps {
  items: readonly { label: string; href?: string; current?: boolean }[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="현재 위치">
      <ol className="flex flex-wrap text-caption text-brand-primary">
        <li>
          <Link href={ROUTES.home} className="hover:underline">
            HOME
          </Link>
        </li>
        {items.map(({ label, href, current }) => (
          <li key={label} aria-current={current ? "location" : undefined} className="before:px-2 before:content-['/'/'']">
            {href ? (
              <Link href={href} className="hover:underline">
                {label}
              </Link>
            ) : (
              label
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
