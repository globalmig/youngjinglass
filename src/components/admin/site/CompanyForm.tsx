"use client";

/** 회사 정보 > 기본 정보 — Figma admin-company. 저장하면 홈페이지 전체에 반영됩니다. */
import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { saveCompany } from "@/app/admin/(console)/company/actions";
import { CompanyHeader } from "@/components/admin/site/CompanyHeader";
import { Button } from "@/components/common/Button";
import { Field } from "@/components/common/Field";
import { ROUTES } from "@/constants/routes";
import type { CompanyInfo } from "@/constants/site";
import { COMPANY_MAX, type CompanyErrors } from "@/lib/admin/site-input";
import { focusByName } from "@/lib/focusByName";

interface CompanyField {
  name: keyof CompanyInfo;
  label: string;
  required?: boolean;
  helper?: ReactNode;
}

interface CompanyCard {
  title: string;
  note?: string;
  fields: CompanyField[];
}

/** 왼쪽 칸, 오른쪽 칸 */
const COLUMNS: CompanyCard[][] = [
  [
    {
      title: "연락처 · 주소",
      fields: [
        { name: "tel", label: "대표 전화", required: true },
        { name: "fax", label: "팩스" },
        { name: "email", label: "이메일", required: true },
        {
          name: "roadAddress",
          label: "도로명 주소",
          required: true,
          helper: (
            <>
              주소를 바꾼 후 저장 버튼을 누르시고{" "}
              <a
                href={ROUTES.location}
                target="_blank"
                rel="noopener"
                aria-label="오시는 길 페이지 (새 창)"
                className="text-brand-primary underline underline-offset-2"
              >
                오시는 길 페이지
              </a>
              의 지도 위치도 확인해주세요.
            </>
          ),
        },
        { name: "jibunAddress", label: "지번 주소" },
      ],
    },
    {
      title: "사업자 정보",
      fields: [
        { name: "name", label: "회사명", required: true },
        { name: "ceo", label: "대표이사", required: true },
        { name: "businessNumber", label: "사업자등록번호", required: true },
      ],
    },
  ],
  [
    {
      title: "운영 시간",
      fields: [
        { name: "weekday", label: "평일", required: true },
        { name: "saturday", label: "토요일" },
        { name: "holiday", label: "일요일 · 공휴일" },
      ],
    },
    {
      title: "SNS 링크",
      note: "비워 두면 홈페이지에서 해당 버튼과 아이콘을 숨깁니다.",
      fields: [
        { name: "kakao", label: "카카오톡 채널" },
        { name: "youtube", label: "유튜브" },
        { name: "instagram", label: "인스타그램" },
        { name: "blog", label: "네이버 블로그" },
      ],
    },
  ],
];

const ORDER = COLUMNS.flat().flatMap(({ fields }) => fields.map(({ name }) => name));

export function CompanyForm({ company }: { company: CompanyInfo }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<CompanyErrors>({});
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const input = Object.fromEntries(new FormData(event.currentTarget)) as Partial<CompanyInfo>;
    setSaved(false);
    startTransition(async () => {
      try {
        const found = await saveCompany(input);
        setErrors(found ?? {});
        setSaved(!found);
        if (found) focusByName(formRef.current, ORDER.find((name) => found[name]));
      } catch (thrown) {
        unstable_rethrow(thrown);
        setErrors({ form: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  };

  return (
    <form
      ref={formRef}
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit}
      onChange={(event) => {
        const { name } = event.target as EventTarget as HTMLInputElement;
        setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }));
        setSaved(false);
      }}
      className="flex flex-col gap-6 lg:gap-8"
    >
      <CompanyHeader
        tab="기본 정보"
        actions={
          <div className="flex flex-wrap items-center gap-4">
            <p role="status" className="text-caption text-gray-600 empty:hidden">
              {saved && "저장했습니다."}
            </p>
            <Button type="submit" icon={null} disabled={pending} className="disabled:opacity-60">
              저장
            </Button>
          </div>
        }
      />
      <p role="alert" className="text-error empty:hidden">
        {errors.form}
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {COLUMNS.map((cards) => (
          <div key={cards[0].title} className="flex min-w-0 flex-col gap-6">
            {cards.map(({ title, note, fields }) => (
              <section key={title} aria-label={title} className="flex flex-col gap-5 rounded-2xl bg-white p-5 md:p-8">
                <div className="flex flex-col gap-1">
                  <h3 className="text-title-1">{title}</h3>
                  {note && <p className="text-caption text-gray-600">{note}</p>}
                </div>
                {fields.map(({ name, label, required, helper }) => (
                  <Field
                    key={name}
                    id={name}
                    label={label}
                    required={required}
                    error={errors[name]}
                    maxLength={COMPANY_MAX}
                    defaultValue={company[name]}
                    helper={helper && <p className="text-caption text-gray-600">{helper}</p>}
                  />
                ))}
              </section>
            ))}
          </div>
        ))}
      </div>
    </form>
  );
}
