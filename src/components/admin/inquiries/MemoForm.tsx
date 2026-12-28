"use client";

/** 문의 상세의 메모 입력. 고객에게는 보이지 않습니다. */
import { useRef, useState, useTransition, type FormEvent } from "react";
import { addMemo } from "@/app/admin/(console)/inquiries/actions";
import { Button } from "@/components/common/Button";
import { FieldError } from "@/components/common/Field";

export function MemoForm({ id }: { id: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = ref.current;
    if (!input) return;
    startTransition(async () => {
      try {
        const result = await addMemo(id, input.value);
        setError(result.error);
        if (result.error) input.focus();
        else input.value = "";
      } catch {
        setError("저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <textarea
          ref={ref}
          aria-label="메모"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "memo-error" : undefined}
          maxLength={1000}
          onChange={() => setError(undefined)}
          placeholder="메모를 입력하세요. 고객에게는 보이지 않습니다."
          className="h-45 w-full resize-y rounded-lg border border-gray-200 px-5 py-4 text-body-m text-gray-900 placeholder:text-gray-400 aria-invalid:border-error"
        />
        <FieldError id="memo-error">{error}</FieldError>
      </div>
      <Button type="submit" variant="outline-dark" icon={null} disabled={pending} className="w-full disabled:opacity-60">
        메모 추가
      </Button>
    </form>
  );
}
