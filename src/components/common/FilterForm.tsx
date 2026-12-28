"use client";

/**
 * 목록 필터 — 고른 값을 주소의 ?key=value로 옮기고 1페이지로 돌아갑니다.
 *   <FilterForm action="/works"><FilterSelect name="brand" label="브랜드" …>…</FilterSelect><SearchField … /></FilterForm>
 * 선택 칸은 고르는 즉시, 검색어는 Enter나 돋보기로 적용합니다. 빈 값은 주소에 넣지 않습니다.
 */
import { useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";
import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/cn";

interface FilterFormProps {
  action: string;
  children: ReactNode;
}

export function FilterForm({ action, children }: FilterFormProps) {
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) params.set(key, value.trim());
    }
    const query = params.toString();
    router.push(query ? `${action}?${query}` : action, { scroll: false });
  };

  return (
    <form role="search" action={action} onSubmit={handleSubmit} className="flex w-full flex-col gap-2 md:w-auto md:max-w-full md:flex-row">
      {children}
    </form>
  );
}

interface FilterSelectProps {
  name: string;
  /** 스크린리더용 이름 */
  label: string;
  defaultValue: string;
  /** 칸 너비. 예) md:w-50 */
  className?: string;
  /** 높이·글자 크기 */
  selectClassName?: string;
  children: ReactNode;
}

export function FilterSelect({
  name,
  label,
  defaultValue,
  className,
  selectClassName = "h-13 text-body-s",
  children,
}: FilterSelectProps) {
  return (
    <div className={cn("relative shrink-0", className)}>
      <select
        name={name}
        aria-label={label}
        defaultValue={defaultValue}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className={cn(
          "w-full cursor-pointer appearance-none rounded-full border border-gray-200 bg-white pr-12 pl-5 text-gray-900",
          selectClassName,
        )}
      >
        {children}
      </select>
      <Icon name="expand_more" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2" />
    </div>
  );
}
