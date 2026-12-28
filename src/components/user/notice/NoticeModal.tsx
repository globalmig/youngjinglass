"use client";

/**
 * 공지 창 — Figma 'Modal / Notice'. 화면 중앙, 최대 높이 80vh(본문만 스크롤)
 * 닫기: X · 닫기 버튼 · 바깥 클릭 · Esc
 */
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { RichText } from "@/components/user/RichText";
import type { Notice } from "@/lib/notices";
import { useModalDialog } from "@/lib/useModalDialog";

interface NoticeModalProps {
  notice: Notice;
  onClose: () => void;
}

export function NoticeModal({ notice, onClose }: NoticeModalProps) {
  const { ref, close, dialogProps } = useModalDialog(onClose);

  return (
    <dialog
      ref={ref}
      aria-labelledby="notice-title"
      {...dialogProps}
      className="m-auto max-h-[80vh] w-180 max-w-[calc(100%-var(--gutter-min)*2)] overflow-hidden rounded-2xl bg-white shadow-[0_16px_48px_rgb(0_0_0/0.16)] backdrop:bg-gray-900/60 open:flex"
    >
      <div className="flex min-h-0 w-full flex-col gap-5 p-5 md:gap-6 md:p-8">
        <header className="flex items-start justify-between gap-6 border-b border-gray-200 pb-5 md:pb-6">
          <div className="flex min-w-0 flex-col gap-2 md:gap-3">
            <time dateTime={notice.date} className="text-caption text-gray-600">
              {notice.date.replaceAll("-", ".")}
            </time>
            <h3 id="notice-title" className="text-heading-4 text-gray-900">
              {notice.title}
            </h3>
          </div>
          <button type="button" onClick={close} className="shrink-0 cursor-pointer rounded-full text-gray-900">
            <Icon name="close" label="닫기" className="size-7" />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <RichText doc={notice.body} imageAlt={notice.title} textClassName="text-body-m text-gray-800" />
        </div>
        <div className="flex justify-end pt-2">
          <Button variant="outline-dark" size="s" icon={null} onClick={close}>
            닫기
          </Button>
        </div>
      </div>
    </dialog>
  );
}
