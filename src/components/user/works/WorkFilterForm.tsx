"use client";

/**
 * 작업 사례 필터 — Figma 'filters' (브랜드 선택 + 차종 검색)
 * 브랜드는 고르는 즉시, 검색어는 Enter나 돋보기로 적용합니다. 두 조건은 함께 적용되고 1페이지로 돌아갑니다.
 */
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Icon } from "@/components/common/Icon";
import { SearchField } from "@/components/user/SearchField";
import { ROUTES } from "@/constants/routes";
import { OTHER_BRAND, WORK_BRANDS } from "@/constants/works";

interface WorkFilterFormProps {
  brand: string;
  q: string;
}

export function WorkFilterForm({ brand, q }: WorkFilterFormProps) {
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) params.set(key, value.trim());
    }
    const query = params.toString();
    router.push(query ? `${ROUTES.works}?${query}` : ROUTES.works, { scroll: false });
  };

  return (
    <form
      role="search"
      action={ROUTES.works}
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-2 md:w-auto md:flex-row"
    >
      <div className="relative md:w-50">
        <select
          name="brand"
          aria-label="브랜드"
          defaultValue={brand}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className="h-13 w-full cursor-pointer appearance-none rounded-full border border-gray-200 bg-white pr-12 pl-5 text-body-s text-gray-900"
        >
          <option value="">모든 브랜드</option>
          {WORK_BRANDS.map((name) => (
            <option key={name}>{name}</option>
          ))}
          <option value={OTHER_BRAND.value}>{OTHER_BRAND.label}</option>
        </select>
        <Icon name="expand_more" className="pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2" />
      </div>
      <SearchField label="차종 검색" defaultValue={q} placeholder="차종을 검색하세요 (예: E-CLASS)" />
    </form>
  );
}
