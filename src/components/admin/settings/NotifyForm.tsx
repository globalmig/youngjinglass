"use client";

/** 새 문의 알림 — Figma admin-settings '새 문의 알림'. enabled가 false면 메일 발송 설정 전입니다. */
import { useState, useTransition, type FormEvent } from "react";
import { unstable_rethrow } from "next/navigation";
import { saveNotifyEmails } from "@/app/admin/(console)/settings/actions";
import { Button } from "@/components/common/Button";
import { Field } from "@/components/common/Field";
import { NOTIFY_EMAIL_MAX, type NotifyErrors } from "@/lib/admin/account-input";
import { focusByName } from "@/lib/focusByName";

export function NotifyForm({ emails, enabled }: { emails: string[]; enabled: boolean }) {
  const [errors, setErrors] = useState<NotifyErrors>({});
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaved(false);
    startTransition(async () => {
      try {
        const found = await saveNotifyEmails(String(data.get("email1") ?? ""), String(data.get("email2") ?? ""));
        setErrors(found ?? {});
        setSaved(!found);
        if (found) focusByName(form, Object.keys(found)[0]);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  const field = { type: "email", maxLength: NOTIFY_EMAIL_MAX, autoComplete: "off", spellCheck: false } as const;

  return (
    <form
      noValidate
      aria-labelledby="notify-title"
      onSubmit={handleSubmit}
      onChange={(event) => {
        const { name } = event.target as EventTarget as HTMLInputElement;
        setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
        setSaved(false);
      }}
      className="flex flex-col gap-5 rounded-2xl bg-white p-5 md:p-8"
    >
      <div className="flex flex-col gap-1">
        <h3 id="notify-title" className="text-title-1">
          새 문의 알림
        </h3>
        <p className="text-caption text-gray-600">홈페이지에 새 문의가 들어오면 아래 이메일로 알려 드립니다.</p>
        {!enabled && (
          <p className="text-caption text-brand-primary">
            메일 발송 설정 전이라 아직 알림이 가지 않습니다. 받을 이메일은 미리 저장해 둘 수 있습니다.
          </p>
        )}
      </div>
      {/* 오류 문구가 생겨도 버튼이 입력칸 옆에 있도록 레이블 높이(24px + 간격 8px)만큼 내립니다. */}
      <div className="grid items-start gap-5 md:grid-cols-2 md:gap-3 lg:grid-cols-[1fr_1fr_auto]">
        <Field
          id="email1"
          label="알림 받을 이메일 1"
          required
          error={errors.email1}
          defaultValue={emails[0]}
          {...field}
        />
        <Field
          id="email2"
          label="알림 받을 이메일 2"
          error={errors.email2}
          defaultValue={emails[1]}
          placeholder="example@email.com"
          {...field}
        />
        <Button
          type="submit"
          variant="dark"
          icon={null}
          disabled={pending}
          className="justify-self-end disabled:opacity-60 md:col-start-2 lg:col-start-3 lg:mt-8.5"
        >
          저장
        </Button>
      </div>
      <p role="alert" className="text-caption text-error empty:hidden">
        {errors.form}
      </p>
      <p role="status" className="text-right text-caption text-gray-600 empty:hidden">
        {saved && "저장했습니다."}
      </p>
    </form>
  );
}
