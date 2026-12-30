"use client";

/**
 * 공통 헤더 — Figma 'Header' (Theme=Dark | Light), 화면 상단에 항상 고정
 * - 상단 비주얼이 있는 페이지(OVERLAY_SECTIONS, 메인은 HOME_OVERLAY가 true일 때): fixed로 사진 위에 겹칩니다. 맨 위에서는 Dark(투명·흰 글자), 스크롤을 내리면 Light(흰 배경·진한 글자)로 바뀝니다.
 * - 그 밖의 하위 페이지: sticky로 본문을 밀어내며 항상 Light입니다.
 * - 로고는 두 가지를 겹쳐 두고 투명도로 전환해 깜빡임 없이 바뀝니다.
 * - 현재 주소가 속한 대메뉴는 브랜드 색·굵은 글자로 표시합니다(구역 주소: constants/routes.ts의 section).
 * - 대메뉴에 마우스를 올리면 모든 하위 메뉴가 전체 폭 패널로 펼쳐지고, 올린 메뉴의 열을 강조합니다(레퍼런스: 한화엔진).
 *   펼치면 대메뉴 너비가 160 → 200px로 패널과 같은 속도(0.3s)로 넓어집니다. 1440px보다 좁으면 화면 폭에 맞춰 116px까지 줄어듭니다.
 *   키보드는 Tab으로 펼치고 Esc로 닫습니다. 터치는 첫 번째 탭에 펼치고, 두 번째 탭에 이동합니다.
 * - lg 미만에서는 대메뉴·전화번호·문의 버튼 대신 햄버거 메뉴(MobileMenu)를 보여 줍니다. 열려 있는 동안 항상 Light입니다.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { Button } from "@/components/common/Button";
import { Logo } from "@/components/common/Logo";
import { MobileMenu } from "@/components/user/MobileMenu";
import { MAIN_MENU, ROUTES } from "@/constants/routes";
import { SITE_NAME } from "@/constants/site";
import { cn } from "@/lib/cn";

/** 상단 비주얼(SubVisual)이 있어 헤더가 겹치는 구역 */
const OVERLAY_SECTIONS = ["/services/"];

/** 메인에서 헤더를 히어로 위에 겹칠지 여부. 사진 히어로(HeroSection)는 true, 동영상 히어로(HeroVideoSection)는 false */
const HOME_OVERLAY: boolean = false;

/** 펼친 패널 높이: 가장 긴 하위 메뉴 줄 수 × 44px + 위아래 여백 24px씩 */
const PANEL_HEIGHT = `${Math.max(...MAIN_MENU.map((item) => item.children.length)) * 2.75 + 3}rem`;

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

export function Header({ tel, telHref }: { tel: string; telHref: string }) {
  const pathname = usePathname();
  const overlay = (HOME_OVERLAY && pathname === ROUTES.home) || OVERLAY_SECTIONS.some((section) => pathname.startsWith(section));
  const scrolled = useScrolled(SCROLL_THRESHOLD);

  // 모바일 메뉴를 연 페이지의 주소. 다른 페이지로 이동하면 닫습니다.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  if (menuPath !== null && menuPath !== pathname) setMenuPath(null);
  const menuOpen = menuPath === pathname;
  const handleMenuChange = useCallback((next: boolean) => setMenuPath(next ? pathname : null), [pathname]);

  const dark = overlay && !scrolled && !menuOpen;

  // 펼친 상태에서 강조할 메뉴의 순서. null이면 닫힌 상태입니다.
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const open = openIndex !== null;
  const close = () => setOpenIndex(null);

  const handleMenuClick = (event: MouseEvent, index: number) => {
    const touch = (event.nativeEvent as PointerEvent).pointerType === "touch";
    if (touch && openIndex !== index) {
      event.preventDefault();
      setOpenIndex(index);
    } else close();
  };

  return (
    <header
      style={{ "--menu-panel": PANEL_HEIGHT } as CSSProperties}
      onPointerLeave={(e) => e.pointerType === "mouse" && close()}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        close();
        // 메뉴의 빈 곳을 누른 경우(relatedTarget 없음)에는 닫지 않습니다.
        if (e.relatedTarget) setMenuPath(null);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        // 숨겨질 하위 메뉴에 있던 포커스를 대메뉴로 돌려놓습니다.
        (e.target as HTMLElement).closest("[data-menu]")?.querySelector("a")?.focus();
        close();
      }}
      className={cn(
        "inset-x-0 top-0 flex h-header items-center border-b px-gutter transition-colors duration-300 ease-in-out",
        menuOpen ? "z-55" : "z-50", // 열린 메뉴는 플로팅 문의 버튼(z-50)보다 위
        overlay ? "fixed" : "sticky",
        dark ? "border-gray-400 text-white" : "border-gray-200 text-gray-900",
        dark && open && "border-white/20",
      )}
    >
      {/* 배경: 펼치면 헤더 아래로 패널 높이만큼 늘어납니다. */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 -z-10 transition-[height,background-color,backdrop-filter] duration-300 ease-in-out motion-reduce:transition-none",
          open ? "h-[calc(100%+var(--menu-panel))]" : "h-full",
          !dark && "bg-white",
          !dark && open && "shadow-[0_16px_32px_rgb(0_0_0/0.08)]",
          dark && open && "bg-gray-950/80 backdrop-blur-lg",
        )}
      />

      <h1 className="shrink-0">
        <Link href={ROUTES.home} className="relative block">
          <span className="sr-only">{SITE_NAME}</span>
          <Logo tone="white" className={cn("transition-opacity duration-300", !dark && "opacity-0")} decorative />
          <Logo tone="color" className={cn("absolute inset-0 transition-opacity duration-300", dark && "opacity-0")} decorative />
        </Link>
      </h1>

      <nav aria-label="주 메뉴" className="hidden h-full min-w-0 flex-1 justify-center lg:flex">
        <ul className="flex h-full">
          {MAIN_MENU.map((item, i) => {
            const active = pathname === item.section || pathname.startsWith(`${item.section}/`);
            const highlighted = openIndex === i;
            return (
              <li
                key={item.href}
                data-menu
                onPointerEnter={(e) => e.pointerType === "mouse" && setOpenIndex(i)}
                onFocus={(e) => e.target.matches(":focus-visible") && setOpenIndex(i)}
                className={cn(
                  "relative h-full transition-[width] duration-300 ease-in-out motion-reduce:transition-none",
                  open ? "w-[clamp(7.25rem,20.67vw-6.1rem,12.5rem)]" : "w-[clamp(7.25rem,11.11vw,10rem)]",
                )}
              >
                {/* after: 굵은 글자 폭을 미리 확보해, 현재 메뉴가 바뀌어도 글자 위치가 흔들리지 않습니다. */}
                <Link
                  href={item.href}
                  data-label={item.label}
                  aria-current={pathname === item.href ? "page" : active ? "true" : undefined}
                  aria-expanded={open}
                  onClick={(e) => handleMenuClick(e, i)}
                  className={cn(
                    "flex h-full flex-col items-center justify-center text-label-l whitespace-nowrap transition-colors lg:text-[length:clamp(1rem,1.25vw,1.125rem)] duration-200 focus-visible:-outline-offset-4",
                    "after:invisible after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-label)/'']",
                    active && "font-bold",
                    (active || highlighted) && "text-brand-primary",
                  )}
                >
                  {item.label}
                </Link>

                <ul
                  aria-label={`${item.label} 하위 메뉴`}
                  className={cn(
                    "absolute inset-x-0 top-full h-(--menu-panel) py-6 transition-[opacity,visibility,background-color] duration-300 ease-in-out motion-reduce:transition-none",
                    // 강조선: 헤더 아래 경계선 위에 겹칩니다.
                    "before:absolute before:inset-x-0 before:-top-px before:h-0.5 before:origin-center before:bg-brand-primary before:transition-transform before:duration-300 motion-reduce:before:transition-none",
                    open ? "visible opacity-100" : "invisible opacity-0",
                    highlighted ? "before:scale-x-100" : "before:scale-x-0",
                    
                  )}
                >
                  {item.children.map((child) => {
                    const current = pathname === child.href;
                    return (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={current ? "page" : undefined}
                          onClick={close}
                          className={cn(
                            "flex h-11 items-center justify-center text-label-m whitespace-nowrap transition-colors duration-200 focus-visible:-outline-offset-2",
                            current && "font-bold",
                            // 어두운 패널에서는 브랜드 색이 잘 보이지 않아 흰색으로 강조합니다.
                            dark
                              ? cn("hover:text-white", current ? "text-white" : "text-white/65")
                              : cn("hover:text-brand-primary", current ? "text-brand-primary" : "text-gray-600"),
                          )}
                        >
                          {child.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-[clamp(1rem,1.67vw,1.5rem)]">
        <a href={telHref} className="hidden text-label-m opacity-90 lg:block">
          {tel}
        </a>
        <div className="hidden lg:block">
          <Button variant={dark ? "outline-light" : "outline-dark"} size="s" href={ROUTES.support.inquiry}>
            견적·예약 문의
          </Button>
        </div>
        <MobileMenu open={menuOpen} onOpenChange={handleMenuChange} pathname={pathname} tel={tel} telHref={telHref} />
      </div>
    </header>
  );
}
