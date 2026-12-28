"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { deleteInquiry } from "@/app/admin/(console)/inquiries/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/common/Button";

/** query: 삭제 후 돌아갈 목록의 조건 */
export function DeleteButton({ id, query }: { id: number; query: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const handleDelete = () =>
    startTransition(async () => {
      try {
        await deleteInquiry(id, query);
      } catch (thrown) {
        unstable_rethrow(thrown); // 목록으로 이동(redirect)
        setError("삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    });

  return (
    <>
      <Button variant="outline-dark" icon={null} onClick={() => setAsking(true)}>
        삭제
      </Button>
      {asking && (
        <ConfirmDialog
          title="이 문의를 삭제할까요?"
          confirmLabel="삭제"
          pending={pending}
          error={error}
          onConfirm={handleDelete}
          onClose={() => {
            setAsking(false);
            setError("");
          }}
        >
          메모와 처리 이력도 함께 지워지며, 되돌릴 수 없습니다.
        </ConfirmDialog>
      )}
    </>
  );
}
