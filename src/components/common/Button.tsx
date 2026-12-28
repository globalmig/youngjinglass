/**
 * 알약형 버튼 — Figma 'Button' 컴포넌트(Style × Size)와 1:1 대응
 *
 *   <Button href={ROUTES.about}>회사소개 바로가기</Button>                         Primary·L, 오른쪽 화살표
 *   <Button variant="outline-dark" size="s" href="/works">더보기</Button>           밝은 배경 보조
 *   <Button variant="outline-light" icon={null} leadingIcon="call" href={TEL_HREF}>전화 문의</Button>
 *   <Button type="submit" icon={null}>보내기</Button>                              href 없으면 <button>
 *
 * variant: primary(브랜드 채움) · outline-light(어두운 배경, 흰 테두리) · outline-dark(밝은 배경) · white(브랜드 배경) · dark(검정 채움, 관리자)
 * size: l(48px, Label/M, 아이콘 20) · s(45px, Label/S, 아이콘 16)
 * 테두리는 inset-ring으로 그려 Figma처럼 높이에 포함되지 않습니다.
 * href가 내부 주소면 next/link, http·tel·mailto면 <a>(외부 링크는 새 창), 없으면 <button>입니다.
 */
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "@/components/common/Icon";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline-light" | "outline-dark" | "white" | "dark";
export type ButtonSize = "l" | "s";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "bg-brand-primary text-white hover:bg-brand-primary/85",
  "outline-light": "inset-ring inset-ring-white text-white hover:bg-white hover:text-gray-900",
  "outline-dark": "inset-ring inset-ring-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white",
  white: "bg-white text-brand-primary hover:bg-brand-primary-50",
  dark: "bg-gray-900 text-white hover:bg-gray-800",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  l: "h-12 px-6 text-label-m",
  s: "h-[45px] pr-5 pl-6 text-label-s",
};

const ICON_SIZE: Record<ButtonSize, string> = { l: "size-5", s: "size-4" };

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 오른쪽 아이콘. null이면 표시하지 않습니다. */
  icon?: IconName | null;
  /** 왼쪽 아이콘. Material 아이콘 이름 또는 직접 만든 요소(SNS 로고 등) */
  leadingIcon?: IconName | ReactNode;
  className?: string;
  children: ReactNode;
}

type ButtonAsLink = ButtonBaseProps & { href: string };
type ButtonAsButton = ButtonBaseProps & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  >;

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const isExternal = (href: string) => /^(https?:|tel:|mailto:)/.test(href);

export function Button({
  variant = "primary",
  size = "l",
  icon = "arrow_forward",
  leadingIcon,
  className,
  children,
  href,
  ...buttonProps
}: ButtonProps) {
  const classes = cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full whitespace-nowrap transition-colors duration-300",
    SIZE_CLASS[size],
    VARIANT_CLASS[variant],
    className,
  );
  const content = (
    <>
      {typeof leadingIcon === "string" ? (
        <Icon name={leadingIcon as IconName} className={ICON_SIZE[size]} />
      ) : (
        leadingIcon
      )}
      {children}
      {icon && <Icon name={icon} className={ICON_SIZE[size]} />}
    </>
  );

  if (href !== undefined) {
    if (isExternal(href)) {
      const newTab = href.startsWith("http");
      return (
        <a
          href={href}
          className={classes}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
