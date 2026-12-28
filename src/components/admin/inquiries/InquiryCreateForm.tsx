"use client";

/**
 * 문의 추가 — Figma admin-inquiries-form. 내방·유선으로 받은 문의를 관리자가 직접 기록합니다.
 * 입력칸은 홈페이지 문의 양식과 같고 개인정보 동의가 없습니다. 이메일·차량번호는 선택입니다.
 */
import { useState, useTransition, type FormEvent } from "react";
import { unstable_rethrow } from "next/navigation";
import { createInquiry } from "@/app/admin/(console)/inquiries/actions";
import { StatusFields } from "@/components/admin/inquiries/StatusFields";
import { LeaveButton } from "@/components/admin/LeaveButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/common/Button";
import { Choice, ChoiceGroup, Field } from "@/components/common/Field";
import { PhoneField } from "@/components/common/PhoneField";
import { QuoteFields } from "@/components/common/QuoteFields";
import type { StatusErrors } from "@/lib/admin/status";
import { focusFirstError, INQUIRY_MAX, INQUIRY_TYPES, type InquiryErrors, type InquiryType } from "@/lib/inquiry";

/** backHref·query: 보던 목록의 주소와 조건 */
export function InquiryCreateForm({ backHref, query }: { backHref: string; query: string }) {
  const [type, setType] = useState<InquiryType>("quote");
  const [errors, setErrors] = useState<InquiryErrors & StatusErrors>({});
  const [failed, setFailed] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const quote = type === "quote";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setFailed(false);
    startTransition(async () => {
      try {
        const result = await createInquiry(new FormData(form), query);
        setErrors(result.errors);
        const { reservedDate, reservedTime, ...rest } = result.errors;
        if (Object.keys(rest).length > 0) focusFirstError(form, rest);
        else form.querySelector<HTMLElement>(`[name="${reservedDate || !reservedTime ? "reservedDate" : "reservedTime"}"]`)?.focus();
      } catch (thrown) {
        unstable_rethrow(thrown); // 저장된 문의 상세로 이동(redirect)
        setFailed(true);
      }
    });
  };

  /** 고친 항목의 오류 문구를 지웁니다. */
  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    setDirty(true);
    setErrors((prev) => (name in prev ? { ...prev, [name]: undefined } : prev));
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={handleChange}
      autoComplete="off"
      className="flex flex-col gap-6 lg:gap-8"
    >
      <PageHeader
        title="문의 추가"
        path="문의 · 예약 관리 / 문의 추가"
        description="내방·유선으로 받은 문의를 기록합니다. 저장하면 문의 목록에 추가됩니다."
        actions={
          <>
            <LeaveButton href={backHref} dirty={dirty}>
              목록으로
            </LeaveButton>
            <Button type="submit" icon={null} disabled={pending} className="disabled:opacity-60">
              {pending ? "저장하는 중" : "저장하기"}
            </Button>
          </>
        }
      />
      <p role="alert" className="text-error empty:hidden">
        {failed && "저장하지 못했습니다. 잠시 후 다시 시도해 주세요."}
      </p>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-10 rounded-2xl bg-white p-5 md:p-8 lg:gap-12">
          <section aria-labelledby="customer-title" className="flex flex-col gap-5">
            <h3 id="customer-title" className="text-title-2">
              고객 정보
            </h3>
            <div className="flex flex-col gap-6">
              <ChoiceGroup id="type" label="문의 종류" required className="grid-cols-2">
                {INQUIRY_TYPES.map(({ value, label }) => (
                  <Choice key={value} type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)}>
                    {label}
                  </Choice>
                ))}
              </ChoiceGroup>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-6">
                <Field
                  id="name"
                  label="이름"
                  required
                  error={errors.name}
                  maxLength={INQUIRY_MAX.name}
                  placeholder="이름을 입력하세요"
                />
                <PhoneField error={errors.phone} autoComplete="off" />
                <Field
                  id="email"
                  label="이메일"
                  hint="(선택)"
                  error={errors.email}
                  type="email"
                  maxLength={INQUIRY_MAX.email}
                  placeholder="example@email.com"
                />
              </div>
            </div>
          </section>

          <fieldset disabled={!quote} hidden={!quote} className="min-w-0">
            <legend className="mb-5 text-title-2">견적 정보</legend>
            <div className="flex flex-col gap-8">
              <QuoteFields errors={errors} plateOptional />
            </div>
          </fieldset>

          <Field
            id="message"
            label="문의 내용"
            required
            multiline
            error={errors.message}
            maxLength={INQUIRY_MAX.message}
            placeholder="파손 상태, 원하는 교환 시기 등 고객이 말한 내용을 입력하세요."
          />
        </div>

        <section
          aria-labelledby="status-title"
          className="flex w-full flex-col gap-4 rounded-2xl bg-white p-6 lg:w-[clamp(19rem,22vw,25rem)] lg:shrink-0"
        >
          <h3 id="status-title" className="text-title-2">
            진행 관리
          </h3>
          <StatusFields errors={errors} />
        </section>
      </div>
    </form>
  );
}
