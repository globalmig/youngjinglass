"use client";

/**
 * 견적·예약 문의 양식 — Figma desktop-inquiry 'form'
 * - 견적 정보는 '견적 문의'일 때만, 출장 지역은 '출장 교환'일 때만 표시합니다. 숨겨도 입력한 값은 남지만 전송되지 않습니다.
 * - 오류는 해당 입력칸 아래에 표시하고 첫 번째 오류로 이동합니다.
 * - '기업 문의'(Figma 제안)는 고객사 확인 후 추가합니다.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { submitInquiry } from "@/app/(user)/support/inquiry/actions";
import { Button } from "@/components/common/Button";
import { Choice, ChoiceGroup, Field, FieldError } from "@/components/common/Field";
import { Icon } from "@/components/common/Icon";
import { ROUTES } from "@/constants/routes";
import { COMPANY, TEL_HREF } from "@/constants/site";
import {
  GLASS_PARTS,
  INQUIRY_MAX,
  INQUIRY_TYPES,
  readInquiry,
  SERVICE_METHODS,
  validateInquiry,
  type InquiryErrors,
  type InquiryField,
  type InquiryType,
  toPhoneDigits,
} from "@/lib/inquiry";
import { useTurnstile } from "@/lib/useTurnstile";

/** 화면에 놓인 순서. 첫 번째 오류로 이동할 때 씁니다. */
const FIELD_ORDER: InquiryField[] = [
  "name",
  "phone",
  "email",
  "car",
  "plate",
  "vin",
  "parts",
  "method",
  "region",
  "message",
  "agree",
];

interface InquiryFormProps {
  defaultType: InquiryType;
  turnstileSiteKey?: string;
}

export function InquiryForm({ defaultType, turnstileSiteKey }: InquiryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [type, setType] = useState<InquiryType>(defaultType);
  const [method, setMethod] = useState("");
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed" | "done">("idle");
  const { containerRef, getToken, dispose } = useTurnstile(turnstileSiteKey);
  const quote = type === "quote";

  const showErrors = (next: InquiryErrors) => {
    setErrors(next);
    const first = FIELD_ORDER.find((name) => next[name]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  /** 고친 항목의 오류 문구를 지웁니다. */
  const clearError = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    setErrors((prev) => (name in prev ? { ...prev, [name]: undefined } : prev));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    const form = new FormData(event.currentTarget);
    const found = validateInquiry(readInquiry(form));
    if (Object.keys(found).length > 0) {
      setStatus("idle");
      showErrors(found);
      return;
    }

    setErrors({});
    setStatus("sending");
    try {
      const token = await getToken();
      if (!token) return setStatus("failed");
      form.set("turnstileToken", token);
      const result = await submitInquiry(form);
      if (result.ok) {
        dispose();
        setStatus("done");
        return;
      }
      if (result.reason === "invalid") {
        setStatus("idle");
        showErrors(result.errors);
        return;
      }
      setStatus("failed");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "done") return <InquiryDone quote={quote} />;

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} onChange={clearError} className="flex flex-col gap-8">
      <a
        href={TEL_HREF}
        className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-gray-50 px-5 py-4 text-body-m text-gray-800 md:px-6"
      >
        <Icon name="call" className="text-brand-primary" />
        <span className="min-w-0 flex-1">급하신 경우 전화 주시면 가장 빠르게 안내해 드립니다.</span>
        <span className="w-full pl-9 text-label-l text-brand-primary md:w-auto md:pl-0">{COMPANY.tel}</span>
      </a>

      <ChoiceGroup id="type" label="문의 종류" required className="grid-cols-2">
        {INQUIRY_TYPES.map(({ value, label }) => (
          <Choice key={value} type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)}>
            {label}
          </Choice>
        ))}
      </ChoiceGroup>

      <div className="grid gap-6 md:grid-cols-2">
        <Field
          id="name"
          label="이름"
          required
          error={errors.name}
          autoComplete="name"
          maxLength={INQUIRY_MAX.name}
          placeholder="이름을 입력하세요"
        />
        <Field
          id="phone"
          label="휴대폰 번호"
          required
          error={errors.phone}
          type="tel"
          autoComplete="tel"
          maxLength={INQUIRY_MAX.phone}
          inputMode="numeric"
          placeholder="- 없이 숫자만 입력하세요"
          onInput={({ currentTarget }) => {
            const digits = toPhoneDigits(currentTarget.value);
            if (digits !== currentTarget.value) currentTarget.value = digits;
          }}
        />
        <Field
          id="email"
          label="이메일"
          required
          error={errors.email}
          type="email"
          autoComplete="email"
          maxLength={INQUIRY_MAX.email}
          placeholder="example@email.com"
          className="md:col-span-2"
        />
      </div>

      <fieldset disabled={!quote} hidden={!quote} aria-label="견적 정보" className="flex min-w-0 flex-col gap-8">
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
            required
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
          helper={
            <div className="text-caption text-gray-600">
              <p>차대번호를 알려주시면 정확한 유리를 더 빠르게 확인할 수 있습니다.</p>
              <details className="group">
                <summary className="flex w-fit cursor-pointer list-none items-center gap-0.5 [&::-webkit-details-marker]:hidden">
                  <span className="underline underline-offset-2">차대번호 확인 방법 보기</span>
                  <Icon name="expand_more" className="size-4 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pt-1">
                  차대번호는 자동차 등록증 오른쪽 위 또는 차대에 붙어 있습니다. (차량마다 위치가 다를 수 있습니다)
                </p>
              </details>
            </div>
          }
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
      </fieldset>

      <Field
        id="message"
        label="문의 내용"
        required
        multiline
        error={errors.message}
        maxLength={INQUIRY_MAX.message}
        placeholder="파손 상태, 원하는 교환 시기 등 궁금하신 내용을 자유롭게 입력해 주세요."
      />

      <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-5 md:p-6">
        <div className="text-body-s text-gray-600">
          <p>회사는 온라인 문의를 이용하는 기업 및 개인을 대상으로 아래와 같이 개인정보를 수집하고 있습니다.</p>
          <ol className="list-inside list-decimal">
            <li>수집 개인정보 항목: 이름, 이메일, 휴대폰 번호, 차대번호, 차량번호</li>
            <li>
              개인정보의 수집 및 이용목적: 문의내용에 대한 확인 및 신속하고 정확한 상담(오류해결 등), 고객불만 발생시 해결
            </li>
            <li>
              개인정보의 이용기간: 수집된 정보는 서비스 이용기간 동안 보관하며, 이 외의 다른 목적으로 사용되지 않습니다.
            </li>
            <li>그 밖의 사항은 개인정보취급방침을 준수합니다.</li>
          </ol>
        </div>
        <label className="flex w-fit cursor-pointer items-center gap-2 text-label-m text-gray-900">
          <input
            type="checkbox"
            name="agree"
            aria-required
            aria-invalid={errors.agree ? true : undefined}
            aria-describedby={errors.agree ? "agree-error" : undefined}
            className="size-5 shrink-0 scroll-mt-40 cursor-pointer accent-brand-primary"
          />
          <span>
            개인정보 수집·이용에 동의합니다. <span className="text-brand-primary">(필수)</span>
          </span>
        </label>
        <FieldError id="agree-error">{errors.agree}</FieldError>
      </div>

      <div className="flex flex-col items-center gap-4 pt-4">
        <div ref={containerRef} className="empty:hidden" />
        <p role="alert" className="text-center text-body-s text-error empty:hidden">
          {status === "failed" &&
            `문의를 접수하지 못했습니다. 잠시 후 다시 시도하시거나 ${COMPANY.tel}로 전화해 주세요.`}
        </p>
        <Button type="submit" aria-disabled={status === "sending"} className="aria-disabled:opacity-60">
          {status === "sending" ? "접수하는 중" : "문의 접수하기"}
        </Button>
      </div>
    </form>
  );
}

function InquiryDone({ quote }: { quote: boolean }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <div className="flex flex-col items-center gap-8 rounded-2xl bg-gray-50 px-5 py-16 text-center lg:py-24">
      <Icon name="check_circle" className="size-14 text-brand-primary" />
      <div className="flex flex-col gap-3">
        <h3 ref={headingRef} tabIndex={-1} className="scroll-mt-60 text-heading-3 text-gray-900 outline-none">
          문의가 접수되었습니다
        </h3>
        <p className="text-body-m text-gray-600">
          {quote ? "내용을 확인한 뒤 견적서를 보내 드립니다." : "내용을 확인한 뒤 담당자가 연락드립니다."}
        </p>
      </div>
      <div className="text-body-s text-gray-800">
        <p>
          급하신 경우{" "}
          <a href={TEL_HREF} className="text-label-m text-brand-primary">
            {COMPANY.tel}
          </a>
          로 전화해 주세요.
        </p>
        <p>{COMPANY.hours.join(" · ")}</p>
      </div>
      <Link href={ROUTES.home} className="text-label-m text-gray-900 underline underline-offset-4">
        홈으로
      </Link>
    </div>
  );
}
