/** 목록 검색칸 — Figma 'search' (알약형 입력칸 + 돋보기 버튼). form 안에서 쓰며 값은 q로 전송됩니다. */
import { Icon } from "@/components/common/Icon";
import { cn } from "@/lib/cn";

interface SearchFieldProps {
  /** 스크린리더용 이름 */
  label: string;
  placeholder: string;
  defaultValue: string;
  /** 입력칸 높이 */
  inputClassName?: string;
}

export function SearchField({ label, placeholder, defaultValue, inputClassName = "h-13" }: SearchFieldProps) {
  return (
    <div className="relative min-w-0 md:w-80">
      <input
        type="search"
        name="q"
        aria-label={label}
        defaultValue={defaultValue}
        maxLength={50}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-full border border-gray-200 bg-white pr-13 pl-5 text-body-s text-gray-900 placeholder:text-gray-400 [&::-webkit-search-cancel-button]:appearance-none",
          inputClassName,
        )}
      />
      <button
        type="submit"
        className="absolute top-1/2 right-2.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-full"
      >
        <Icon name="search" label="검색" className="size-5" />
      </button>
    </div>
  );
}
