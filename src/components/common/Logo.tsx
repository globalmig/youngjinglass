/**
 * 영진안전유리 로고 (176×44, Figma Header·Footer 'logo') — 클라이언트 제공 원본 SVG
 *   <Logo />               어두운 배경용(흰 글자) — 메인 헤더(Dark), 푸터
 *   <Logo tone="color" />  밝은 배경용(브랜드 컬러 글자) — Light 헤더
 * 홈으로 가는 링크가 필요하면 바깥에서 <Link href="/">로 감쌉니다.
 */
import Image from "next/image";
import { SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";

const SRC = {
  white: "/images/logo_youngjinglass_white.svg",
  color: "/images/logo_youngjinglass.svg",
} as const;

interface LogoProps {
  tone?: keyof typeof SRC;
  /** 같은 로고를 겹쳐 둘 때 두 번째 것은 스크린리더가 읽지 않도록 합니다. */
  decorative?: boolean;
  className?: string;
}

export function Logo({ tone = "white", decorative, className }: LogoProps) {
  return (
    <Image
      src={SRC[tone]}
      alt={decorative ? "" : SITE_NAME}
      width={176}
      height={44}
      unoptimized // SVG는 변환 없이 그대로 사용
      className={cn("h-9 w-auto lg:h-11", className)}
    />
  );
}
