"use client";

/** 작업 사례 '공통 문구 수정' 버튼과 창 — Figma admin-works-common-modal. 문구는 한 벌이며 모든 글 아래에 표시됩니다. */
import { useState, useTransition } from "react";
import { saveWorkNotice } from "@/app/admin/(console)/posts/actions";
import { FormDialog } from "@/components/admin/FormDialog";
import { Button } from "@/components/common/Button";
import { Field } from "@/components/common/Field";
import { POST_MAX, type WorkNoticeErrors } from "@/lib/admin/post-input";
import { focusByName } from "@/lib/focusByName";

export function WorkNoticeButton({ title, body }: { title: string; body: string }) {
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<WorkNoticeErrors>({});
  const [pending, startTransition] = useTransition();
  const close = () => {
    setOpen(false);
    setErrors({});
  };

  const handleSubmit = (form: HTMLFormElement) => {
    const data = new FormData(form);
    startTransition(async () => {
      try {
        const found = await saveWorkNotice({ title: String(data.get("title")), body: String(data.get("body")) });
        if (!found) return close();
        setErrors(found);
        focusByName(form, Object.keys(found)[0]);
      } catch {
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  return (
    <>
      <Button variant="outline-dark" icon={null} leadingIcon="edit" onClick={() => setOpen(true)}>
        공통 문구 수정
      </Button>
      {open && (
        <FormDialog
          title="공통 문구 수정"
          description="모든 작업 사례 글 아래에 자동으로 표시되는 문구입니다. 저장하면 이미 올린 글에도 바로 반영됩니다."
          pending={pending}
          error={errors.form}
          onSubmit={handleSubmit}
          onChange={(name) => setErrors((prev) => ({ ...prev, [name]: undefined }))}
          onClose={close}
        >
          <Field id="title" label="제목" required error={errors.title} maxLength={POST_MAX.title} defaultValue={title} />
          <Field
            id="body"
            label="내용"
            required
            multiline
            className="[&_textarea]:h-60"
            error={errors.body}
            maxLength={POST_MAX.noticeBody}
            defaultValue={body}
          />
        </FormDialog>
      )}
    </>
  );
}
