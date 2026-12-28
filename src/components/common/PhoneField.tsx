"use client";

/** 휴대폰 번호 입력칸. 숫자만 남기고, 붙여넣은 번호의 대시·국가번호도 정리합니다. */
import { Field } from "@/components/common/Field";
import { INQUIRY_MAX, toPhoneDigits } from "@/lib/inquiry";

export function PhoneField({ error, autoComplete }: { error?: string; autoComplete: "tel" | "off" }) {
  return (
    <Field
      id="phone"
      label="휴대폰 번호"
      required
      error={error}
      type="tel"
      autoComplete={autoComplete}
      maxLength={INQUIRY_MAX.phone}
      inputMode="numeric"
      placeholder="- 없이 숫자만 입력하세요"
      onInput={({ currentTarget }) => {
        const digits = toPhoneDigits(currentTarget.value);
        if (digits !== currentTarget.value) currentTarget.value = digits;
      }}
    />
  );
}
