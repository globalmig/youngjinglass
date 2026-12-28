"use client";

/**
 * 견적 정보 입력칸 (차종 · 차량번호 · 차대번호 · 교환 부위 · 받는 방법 · 출장 지역)
 * 홈페이지 문의 양식과 관리자 '문의 추가'가 함께 씁니다. 출장 지역은 '출장 교환'일 때만 표시합니다.
 */
import { useState, type ReactNode } from "react";
import { Choice, ChoiceGroup, Field } from "@/components/common/Field";
import { GLASS_PARTS, INQUIRY_MAX, SERVICE_METHODS, type InquiryErrors } from "@/lib/inquiry";

interface QuoteFieldsProps {
  errors: InquiryErrors;
  /** 차량번호를 선택 입력으로 (관리자) */
  plateOptional?: boolean;
  vinHelper?: ReactNode;
}

export function QuoteFields({ errors, plateOptional, vinHelper }: QuoteFieldsProps) {
  const [method, setMethod] = useState("");

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2">
        <Field
          id="car"
          label="차종 · 연식"
          required
          error={errors.car}
          maxLength={INQUIRY_MAX.car}
          placeholder="예: BENZ E-CLASS 2022"
        />
        <Field
          id="plate"
          label="차량번호"
          required={!plateOptional}
          hint={plateOptional ? "(선택)" : undefined}
          error={errors.plate}
          maxLength={INQUIRY_MAX.plate}
          placeholder="예: 12가 3456"
        />
      </div>
      <Field
        id="vin"
        label="차대번호"
        hint="(선택)"
        error={errors.vin}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        placeholder="차대번호 17자리를 입력하세요"
        helper={vinHelper}
      />
      <ChoiceGroup
        id="parts"
        label="교환 부위"
        hint="(복수 선택 가능)"
        required
        error={errors.parts}
        className="grid-cols-2 md:grid-cols-4"
      >
        {GLASS_PARTS.map((part) => (
          <Choice key={part} type="checkbox" name="parts" value={part}>
            {part}
          </Choice>
        ))}
      </ChoiceGroup>
      <div className="flex flex-col gap-3">
        <ChoiceGroup id="method" label="받는 방법" required error={errors.method} className="grid-cols-2">
          {SERVICE_METHODS.map(({ value, label }) => (
            <Choice
              key={value}
              type="radio"
              name="method"
              value={value}
              checked={method === value}
              onChange={() => setMethod(value)}
            >
              {label}
            </Choice>
          ))}
        </ChoiceGroup>
        <fieldset disabled={method !== "mobile"} hidden={method !== "mobile"} className="min-w-0">
          <Field
            id="region"
            label="출장 지역"
            required
            error={errors.region}
            maxLength={INQUIRY_MAX.region}
            placeholder="예: 서울 강남구 (동까지 입력)"
          />
        </fieldset>
      </div>
    </>
  );
}
