"use client";

/** 메인 배너 문구 — Figma admin-main '메인 배너 문구'. 모든 배너 사진에 공통으로 보이며, 배너의 버튼은 고정입니다. */
import { useState, useTransition, type FormEvent } from "react";
import { unstable_rethrow } from "next/navigation";
import { saveHeroCopy } from "@/app/admin/(console)/main/actions";
import { Button } from "@/components/common/Button";
import { Field } from "@/components/common/Field";
import type { HeroCopy } from "@/constants/site";
import { HERO_COPY_MAX, type HeroCopyErrors } from "@/lib/admin/site-input";
import { focusByName } from "@/lib/focusByName";

export function HeroCopyForm({ copy }: { copy: HeroCopy }) {
  const [errors, setErrors] = useState<HeroCopyErrors>({});
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const input = Object.fromEntries(new FormData(form)) as Partial<HeroCopy>;
    setSaved(false);
    startTransition(async () => {
      try {
        const found = await saveHeroCopy(input);
        setErrors(found ?? {});
        setSaved(!found);
        if (found) focusByName(form, Object.keys(found)[0]);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  return (
    <form
      noValidate
      autoComplete="off"
      aria-label="메인 배너 문구"
      onSubmit={handleSubmit}
      onChange={(event) => {
        const { name } = event.target as EventTarget as HTMLInputElement;
        setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
        setSaved(false);
      }}
      className="flex flex-col gap-6 rounded-2xl bg-white p-5 md:p-8"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-title-1">메인 배너 문구</h3>
        <p className="text-caption text-gray-600">
          배너 사진 위에 보이는 문구입니다. 제목과 설명은 입력한 대로 줄이 바뀝니다.
        </p>
      </div>
      <Field
        id="eyebrow"
        label="상단 문구"
        required
        error={errors.eyebrow}
        maxLength={HERO_COPY_MAX.eyebrow}
        defaultValue={copy.eyebrow}
      />
      <div className="grid items-start gap-6 md:grid-cols-2">
        <Field
          id="title"
          label="제목"
          required
          multiline
          error={errors.title}
          maxLength={HERO_COPY_MAX.title}
          defaultValue={copy.title}
          className="[&_textarea]:h-28"
        />
        <Field
          id="description"
          label="설명"
          required
          multiline
          error={errors.description}
          maxLength={HERO_COPY_MAX.description}
          defaultValue={copy.description}
          className="[&_textarea]:h-28"
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-4">
        <p role="alert" className="text-caption text-error empty:hidden">
          {errors.form}
        </p>
        <p role="status" className="text-caption text-gray-600 empty:hidden">
          {saved && "저장했습니다."}
        </p>
        <Button type="submit" icon={null} disabled={pending} className="disabled:opacity-60">
          저장
        </Button>
      </div>
    </form>
  );
}
