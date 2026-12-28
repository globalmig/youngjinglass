"use client";

/** 입력 화면의 '취소'·'목록으로'. 바뀐 내용이 있으면(dirty) 나갈지 먼저 묻습니다. */
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/common/Button";

export function LeaveButton({ href, dirty, children }: { href: string; dirty: boolean; children: ReactNode }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button variant="outline-dark" icon={null} onClick={() => (dirty ? setAsking(true) : router.push(href))}>
        {children}
      </Button>
      {asking && (
        <ConfirmDialog
          title="목록으로 나갈까요?"
          confirmLabel="나가기"
          onConfirm={() => router.push(href)}
          onClose={() => setAsking(false)}
        >
          입력한 내용이 저장되지 않습니다.
        </ConfirmDialog>
      )}
    </>
  );
}
