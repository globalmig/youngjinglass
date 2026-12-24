/** 다음 글·이전 글 — Figma 'prev-next'. 행 전체가 링크이고, 글이 없으면 안내 문구를 표시합니다. */
import Link from "next/link";
import { Icon } from "@/components/common/Icon";
import { workHref, type WorkFilter, type WorkLink } from "@/lib/works";

interface AdjacentWorksProps {
  next: WorkLink | null;
  prev: WorkLink | null;
  filter: WorkFilter;
}

export function AdjacentWorks({ next, prev, filter }: AdjacentWorksProps) {
  const rows = [
    { label: "다음 글", icon: "expand_less", work: next },
    { label: "이전 글", icon: "expand_more", work: prev },
  ] as const;
  const rowClass = "flex h-16 items-center gap-4 md:gap-6 lg:h-20";

  return (
    <ul className="w-full divide-y divide-gray-200 border-y border-gray-200">
      {rows.map(({ label, icon, work }) => {
        const name = (
          <span className="flex w-20 shrink-0 items-center gap-1 text-label-m text-gray-600 md:w-24 md:gap-2">
            <Icon name={icon} className="size-5" />
            {label}
          </span>
        );
        return (
          <li key={label}>
            {work ? (
              <Link href={workHref(filter, work.id)} className={`${rowClass} group`}>
                {name}
                <span className="min-w-0 flex-1 truncate text-body-m text-gray-900 group-hover:underline">{work.title}</span>
                <time dateTime={work.date} className="hidden shrink-0 text-caption text-gray-400 md:block">
                  {work.date.replaceAll("-", ".")}
                </time>
              </Link>
            ) : (
              <p className={rowClass}>
                {name}
                <span className="text-body-m text-gray-400">{label}이 없습니다.</span>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
