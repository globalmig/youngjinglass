"use client";

/**
 * 공통 헤더 — Figma 'Header' (Theme=Dark | Light), 화면 상단에 항상 고정
 * - 메인(/): fixed로 Hero 위에 겹칩니다. 맨 위에서는 Dark(투명·흰 글자), 스크롤을 내리면 Light(흰 배경·진한 글자)로 바뀝니다.
 * - 하위 페이지: sticky로 본문을 밀어내며 항상 Light입니다.
 * - 로고는 두 가지를 겹쳐 두고 투명도로 전환해 깜빡임 없이 바뀝니다.
 * - lg 미만에서는 대메뉴·전화번호를 숨깁니다. (모바일 메뉴는 모바일 시안 작업 때 추가)
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/common/Button";
import { Logo } from "@/components/common/Logo";
import { MAIN_MENU, ROUTES } from "@/constants/routes";
import { COMPANY, SITE_NAME, TEL_HREF } from "@/constants/site";
import { cn } from "@/lib/cn";

/** 이만큼(px) 내려가면 Light로 바꿉니다. */
const SCROLL_THRESHOLD = 10;

/** 페이지가 맨 위에서 내려갔는지 여부. Lenis는 네이티브 스크롤 위에서 동작하므로 window scroll 이벤트로 충분합니다. */
function useScrolled(threshold: number) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update(); // 새로고침으로 중간 위치에서 시작한 경우
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);
  return scrolled;
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === ROUTES.home;
  const scrolled = useScrolled(SCROLL_THRESHOLD);
  const dark = isHome && !scrolled;

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-50 flex h-header items-center border-b px-gutter transition-colors duration-300 ease-in-out",
        isHome ? "fixed" : "sticky",
        dark ? "border-gray-400 bg-transparent text-white" : "border-gray-200 bg-white text-gray-900",
      )}
    >
      {/* 사이트의 유일한 h1. 제목 텍스트는 sr-only span이 맡고 로고 이미지는 장식(alt="")으로 둡니다. */}
      <h1 className="shrink-0">
        <Link href={ROUTES.home} className="relative block">
          <span className="sr-only">{SITE_NAME}</span>
          <Logo tone="white" className={cn("transition-opacity duration-300", !dark && "opacity-0")} decorative />
          <Logo tone="color" className={cn("absolute inset-0 transition-opacity duration-300", dark && "opacity-0")} decorative />
        </Link>
      </h1>

      <nav aria-label="주 메뉴" className="hidden flex-1 lg:block lg:pl-16 xl:pl-24">
        <ul className="flex gap-10 xl:gap-14">
          {MAIN_MENU.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-label-l transition-opacity hover:opacity-70" aria-current={pathname.startsWith(item.href) ? "page" : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="ml-auto flex items-center gap-6">
        <a href={TEL_HREF} className="hidden text-label-m opacity-90 lg:block">
          {COMPANY.tel}
        </a>
        <Button variant={dark ? "outline-light" : "outline-dark"} size="s" href={ROUTES.support.inquiry}>
          견적·예약 문의
        </Button>
      </div>
    </header>
  );
}
