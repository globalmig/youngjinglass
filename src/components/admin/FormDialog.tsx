"use client";

/**
 * 입력 창 — Figma 'Modal / FAQ', 'Modal / 공통 문구' (720px)
 *   {open && <FormDialog title="질문 추가" pending={…} error={…} onSubmit={(form) => …} onClose={() => setOpen(false)}>…</FormDialog>}
 * 닫기: X · 취소 · Esc. 바뀐 내용이 있으면 먼저 묻습니다. 실수로 닫히지 않게 바깥을 눌러도 닫지 않습니다.
 */
import { useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { useModalDialog } from "@/lib/useModalDialog";

interface FormDialogProps {
  title: string;
  description?: string;
  pending: boolean;
  /** 저장 실패 안내 */
  error?: string;
  onSubmit: (form: HTMLFormElement) => void;
  onChange?: (name: string) => void;
  onClose: () => void;
  children: ReactNode;
}

export function FormDialog({ title, description, pending, error, onSubmit, onChange, onClose, children }: FormDialogProps) {
  const { ref, close, dialogProps } = useModalDialog(onClose);
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const requestClose = () => (dirty ? setLeaving(true) : close());

  return (
    <>
      <dialog
        ref={ref}
        {...dialogProps}
        onClick={undefined}
        // Esc: 브라우저가 바로 닫지 않게 막고 직접 묻습니다.
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          requestClose();
        }}
        onCancel={(event) => {
          event.preventDefault();
          requestClose();
        }}
        aria-labelledby="form-dialog-title"
        className="m-auto max-h-[90dvh] w-180 max-w-[calc(100%-var(--gutter-min)*2)] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-[0_16px_48px_rgb(0_0_0/0.16)] backdrop:bg-gray-900/60"
      >
        <form
          noValidate
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            onSubmit(event.currentTarget);
          }}
          onChange={(event) => {
            setDirty(true);
            onChange?.((event.target as EventTarget as HTMLInputElement).name);
          }}
          className="flex flex-col gap-6 p-5 md:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <h3 id="form-dialog-title" className="text-heading-4 text-gray-900">
              {title}
            </h3>
            <button
              type="button"
              onClick={requestClose}
              className="-mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-gray-900 hover:bg-gray-50"
            >
              <Icon name="close" label="닫기" />
            </button>
          </div>
          {description && <p className="text-caption text-gray-600">{description}</p>}
          {children}
          <p role="alert" className="text-caption text-error empty:hidden">
            {error}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline-dark" icon={null} onClick={requestClose}>
              취소
            </Button>
            <Button type="submit" icon={null} disabled={pending} className="disabled:opacity-60">
              저장
            </Button>
          </div>
        </form>
      </dialog>
      {leaving && (
        <ConfirmDialog
          title="창을 닫을까요?"
          confirmLabel="닫기"
          onConfirm={() => {
            // 확인 창을 먼저 없애야 포커스가 이 창을 연 버튼으로 돌아갑니다.
            flushSync(() => setLeaving(false));
            close();
          }}
          onClose={() => setLeaving(false)}
        >
          입력한 내용이 저장되지 않습니다.
        </ConfirmDialog>
      )}
    </>
  );
}
