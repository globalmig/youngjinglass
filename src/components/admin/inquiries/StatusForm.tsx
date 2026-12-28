"use client";

/** 문의 상세의 '진행 관리'. 저장하면 처리 이력에 자동으로 남습니다. */
import { useState, useTransition, type FormEvent } from "react";
import { updateStatus } from "@/app/admin/(console)/inquiries/actions";
import { StatusFields } from "@/components/admin/inquiries/StatusFields";
import { Button } from "@/components/common/Button";
import type { StatusErrors } from "@/lib/admin/status";
import type { InquiryStatus } from "@/lib/inquiry";

interface StatusFormProps {
  id: number;
  status: InquiryStatus;
  reservedAt: string | null;
}

export function StatusForm({ id, status, reservedAt }: StatusFormProps) {
  const [errors, setErrors] = useState<StatusErrors>({});
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    startTransition(async () => {
      try {
        const result = await updateStatus(id, new FormData(form));
        setErrors(result.errors ?? {});
        setMessage(result.message);
        const first = result.errors && Object.keys(result.errors)[0];
        if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      } catch {
        setMessage("저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={() => {
        setErrors({});
        setMessage("");
      }}
      className="flex flex-col gap-4"
    >
      <StatusFields defaultStatus={status} defaultReservedAt={reservedAt} errors={errors} />
      <Button type="submit" variant="dark" icon={null} disabled={pending} className="w-full disabled:opacity-60">
        저장
      </Button>
      <p role="status" className="text-center text-caption text-gray-600 empty:hidden">
        {message}
      </p>
    </form>
  );
}
