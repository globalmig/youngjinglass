/**
 * 입력칸·선택지 — Figma 'Form / Field', 'Form / Choice'
 *   <Field id="name" label="이름" required error={errors.name} placeholder="이름을 입력하세요" />
 *   <Field id="message" label="문의 내용" multiline />
 *   <ChoiceGroup id="method" label="받는 방법" required error={…}><Choice type="radio" name="method" value="visit">내방</Choice></ChoiceGroup>
 * name은 id와 같습니다. 오류 문구는 입력칸 아래에 표시하고 스크린리더에도 연결합니다.
 */
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/cn";

function LabelText({ children, required, hint }: { children: ReactNode; required?: boolean; hint?: string }) {
  return (
    <>
      {children}
      {required && (
        <span aria-hidden className="ml-1 text-brand-primary">
          *
        </span>
      )}
      {hint && <span className="ml-1 text-caption text-gray-400">{hint}</span>}
    </>
  );
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="text-caption text-error">
      {children}
    </p>
  );
}

interface FieldBaseProps {
  id: string;
  label: string;
  required?: boolean;
  /** 레이블 옆 보조 표시. 예) (선택) */
  hint?: string;
  error?: string;
  /** 입력칸 아래 안내 */
  helper?: ReactNode;
}

type FieldProps = FieldBaseProps &
  (
    | ({ multiline?: false } & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "name" | "required">)
    | ({ multiline: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "name" | "required">)
  );

export function Field({ id, label, required, hint, error, helper, className, ...props }: FieldProps) {
  const errorId = `${id}-error`;
  const shared = {
    id,
    name: id,
    // 브라우저 기본 말풍선 대신 직접 안내하므로 aria-required만 씁니다.
    "aria-required": required || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className:
      "w-full scroll-mt-40 rounded-lg border border-gray-200 bg-white px-5 text-body-m text-gray-900 placeholder:text-gray-400 aria-invalid:border-error",
  };
  const { multiline, ...rest } = props;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-label-m text-gray-900">
        <LabelText required={required} hint={hint}>
          {label}
        </LabelText>
      </label>
      {multiline ? (
        <textarea
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          {...shared}
          className={`${shared.className} h-45 resize-y py-4`}
        />
      ) : (
        <input
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          {...shared}
          className={`${shared.className} h-13`}
        />
      )}
      <FieldError id={errorId}>{error}</FieldError>
      {helper}
    </div>
  );
}

interface ChoiceGroupProps extends Omit<FieldBaseProps, "helper"> {
  /** 선택지 칸 배치. 예) grid-cols-2 */
  className?: string;
  children: ReactNode;
}

export function ChoiceGroup({ id, label, required, hint, error, className, children }: ChoiceGroupProps) {
  const errorId = `${id}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined} className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-label-m text-gray-900">
        <LabelText required={required} hint={hint}>
          {label}
          {required && <span className="sr-only"> (필수)</span>}
        </LabelText>
      </legend>
      <div className={cn("grid gap-3", className)}>{children}</div>
      <FieldError id={errorId}>{error}</FieldError>
    </fieldset>
  );
}

type ChoiceProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { type: "radio" | "checkbox"; children: ReactNode };

export function Choice({ children, ...props }: ChoiceProps) {
  return (
    <label className="group relative flex h-13 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 text-label-m whitespace-nowrap text-gray-600 inset-ring inset-ring-gray-200 outline-offset-2 outline-brand-primary transition-colors duration-300 hover:bg-gray-50 has-checked:bg-brand-primary-50 has-checked:text-brand-primary has-checked:inset-ring-[1.5px] has-checked:inset-ring-brand-primary has-focus-visible:outline-2">
      <input {...props} className="absolute inset-0 size-full scroll-mt-40 cursor-pointer appearance-none rounded-lg outline-none" />
      <Icon name="check" className="hidden size-5 group-has-checked:block" />
      {children}
    </label>
  );
}
