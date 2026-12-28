/** 표의 수정·삭제·이동 버튼 (38px) — Figma 'btn/수정', 'btn/삭제'. href가 있으면 링크입니다. */
import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "@/components/common/Icon";

const CLASS =
  "relative z-10 grid size-9.5 shrink-0 cursor-pointer place-items-center rounded-lg bg-white text-gray-900 inset-ring inset-ring-gray-200 transition-colors duration-300 hover:bg-gray-50 aria-disabled:cursor-default aria-disabled:text-gray-300 aria-disabled:hover:bg-white";

type IconButtonProps = { icon: IconName; label: string; href?: string } & Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "children" | "aria-label"
>;

export function IconButton({ icon, label, href, ...props }: IconButtonProps) {
  const content = <Icon name={icon} className="size-5" />;
  if (href) {
    return (
      <Link href={href} aria-label={label} className={CLASS}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} className={CLASS} {...props}>
      {content}
    </button>
  );
}
