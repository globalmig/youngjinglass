/**
 * 페이지 번호 — Figma 'pagination' (40px 원, 현재 페이지는 진한 배경). 번호는 현재 페이지 주변 5개까지 보입니다.
 *   <Pagination page={2} totalPages={17} hrefOf={(page) => `/works?page=${page}`} />
 */
import Link from "next/link";
import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/cn";

const VISIBLE = 5;

interface PaginationProps {
  page: number;
  totalPages: number;
  hrefOf: (page: number) => string;
}

export function Pagination({ page, totalPages, hrefOf }: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - Math.floor(VISIBLE / 2), totalPages - VISIBLE + 1));
  const pages = Array.from({ length: Math.min(VISIBLE, totalPages) }, (_, i) => start + i);
  const circle = "flex size-10 items-center justify-center rounded-full transition-colors duration-300";

  const arrow = (target: number, icon: "chevron_left" | "chevron_right", label: string) =>
    target < 1 || target > totalPages ? (
      <span aria-hidden className={cn(circle, "text-gray-300 inset-ring inset-ring-gray-200")}>
        <Icon name={icon} className="size-5" />
      </span>
    ) : (
      <Link
        href={hrefOf(target)}
        className={cn(circle, "text-gray-900 inset-ring inset-ring-gray-200 hover:bg-gray-50")}
      >
        <Icon name={icon} label={label} className="size-5" />
      </Link>
    );

  return (
    <nav aria-label="페이지" className="flex items-center gap-1 md:gap-2">
      {arrow(page - 1, "chevron_left", "이전 페이지")}
      {pages.map((n) => (
        <Link
          key={n}
          href={hrefOf(n)}
          aria-label={`${n}페이지`}
          aria-current={n === page ? "page" : undefined}
          className={cn(circle, "text-label-m", n === page ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-50")}
        >
          {n}
        </Link>
      ))}
      {arrow(page + 1, "chevron_right", "다음 페이지")}
    </nav>
  );
}
