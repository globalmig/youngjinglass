/** 관리자 화면 오른쪽 설정 칸의 입력 부품 — Figma 'select', 'date' (레이블 16px, 칸 52px) */
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { FieldError } from "@/components/common/Field";
import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/cn";

const CONTROL =
  "h-13 w-full rounded-lg border border-gray-200 bg-white pl-4 text-body-s text-gray-900 aria-invalid:border-error";

interface LabeledProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function Labeled({ id, label, required, error, className, children }: LabeledProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={id} className="text-label-m text-gray-900">
        {label}
        {required && (
          <span aria-hidden className="ml-1 text-brand-primary">
            *
          </span>
        )}
      </label>
      {children}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Labeled 안의 입력칸에 넣는 공통 속성 */
export const controlProps = (id: string, error?: string) => ({
  id,
  name: id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function Select({ children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={cn(CONTROL, "cursor-pointer appearance-none pr-10")}>
        {children}
      </select>
      <Icon name="expand_more" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" />
    </div>
  );
}

export function TextInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "className">) {
  return <input {...props} className={cn(CONTROL, "min-w-0 pr-3")} />;
}

export function DateInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type">) {
  return <TextInput type="date" min="2000-01-01" max="2099-12-31" {...props} />;
}
