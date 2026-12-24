"use client";

/**
 * 공지 목록 — Figma desktop-notice 'list'. 행을 누르면 공지 창이 열립니다.
 * 열린 공지는 주소 ?id= 로 표시해 링크로 공유할 수 있고, 브라우저 뒤로 가기로도 닫힙니다.
 * 본문을 목록과 함께 받아 두어 서버를 다시 거치지 않고 바로 엽니다.
 */
import { useSearchParams } from "next/navigation";
import type { MouseEvent } from "react";
import { NoticeModal } from "@/components/user/notice/NoticeModal";
import { cn } from "@/lib/cn";
import type { Notice } from "@/lib/notices";

export interface NoticeListItem extends Notice {
  /** 목록 번호 */
  number: number;
  /** 창이 열린 주소 */
  href: string;
}

interface NoticeListProps {
  items: NoticeListItem[];
  /** 창을 닫은 뒤의 주소 */
  listHref: string;
  /** 공유 링크로 들어왔지만 현재 목록에 없는 공지 */
  shared: Notice | null;
}

export function NoticeList({ items, listHref, shared }: NoticeListProps) {
  const id = Number(useSearchParams().get("id"));
  const opened = items.find((item) => item.id === id) ?? (shared?.id === id ? shared : null);

  const open = (event: MouseEvent, href: string) => {
    // 새 탭으로 열기는 브라우저 동작을 따릅니다.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    window.history.pushState(null, "", href);
  };

  return (
    <>
      <ul className="border-t border-gray-900">
        {items.map(({ id: key, number, title, date, pinned, href }) => (
          <li key={key}>
            <a
              href={href}
              aria-haspopup="dialog"
              onClick={(event) => open(event, href)}
              className={cn(
                "group flex min-h-20 items-center gap-2 border-b border-gray-200 py-4 pr-4 focus-visible:-outline-offset-2 md:gap-6 md:pr-10",
                pinned && "bg-brand-primary-50",
              )}
            >
              <span className="flex w-16 shrink-0 justify-center md:w-20">
                {pinned ? (
                  <span className="rounded-full bg-brand-primary px-3 py-0.5 text-label-s text-white">공지</span>
                ) : (
                  <span className="text-body-s text-gray-400">{number}</span>
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-6">
                <span className="min-w-0 flex-1 text-label-l text-gray-900 group-hover:underline">{title}</span>
                <time dateTime={date} className="shrink-0 text-caption text-gray-600">
                  {date.replaceAll("-", ".")}
                </time>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {opened && (
        <NoticeModal
          key={opened.id}
          notice={opened}
          onClose={() => window.history.replaceState(null, "", listHref)}
        />
      )}
    </>
  );
}
