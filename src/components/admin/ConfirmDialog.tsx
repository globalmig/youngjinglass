"use client";

/**
 * 확인 창. 화면에 있는 동안 열려 있습니다.
 *   {asking && <ConfirmDialog title="문의를 삭제할까요?" confirmLabel="삭제" onConfirm={…} onClose={() => setAsking(false)}>…</ConfirmDialog>}
 * 처음 포커스는 '취소'에 두어 Enter로 바로 실행되지 않게 합니다.
 */
import type { ReactNode } from "react";
import { Button } from "@/components/common/Button";
import { useModalDialog } from "@/lib/useModalDialog";

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  /** 처리 중: 버튼을 잠급니다. */
  pending?: boolean;
  /** 실패 안내 */
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function ConfirmDialog({ title, confirmLabel, pending, error, onConfirm, onClose, children }: ConfirmDialogProps) {
  const { ref, close, dialogProps } = useModalDialog(onClose);
  return (
    <dialog
      ref={ref}
      {...dialogProps}
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      className="m-auto w-110 max-w-[calc(100%-var(--gutter-min)*2)] rounded-2xl bg-white shadow-[0_16px_48px_rgb(0_0_0/0.16)] backdrop:bg-gray-900/60"
    >
      <div className="flex flex-col gap-6 p-6 md:p-8">
        <div className="flex flex-col gap-2">
          <h3 id="confirm-title" className="text-title-1 text-gray-900">
            {title}
          </h3>
          <p id="confirm-text" className="text-gray-600">
            {children}
          </p>
          <p role="alert" className="text-caption text-error empty:hidden">
            {error}
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline-dark" icon={null} onClick={close}>
            취소
          </Button>
          <Button variant="dark" icon={null} disabled={pending} onClick={onConfirm} className="disabled:opacity-60">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
