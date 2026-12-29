"use client";

/**
 * 모바일·태블릿(lg 미만) 메뉴 — 헤더 오른쪽의 햄버거 버튼과, 헤더 아래 화면을 채우는 전체 메뉴
 * - 여닫는 상태는 Header가 관리합니다(열려 있는 동안 헤더를 Light로 바꾸기 위해서입니다).
 * - 닫기: 닫기 버튼 · 메뉴 선택 · Esc · 페이지 이동 · 포커스가 헤더 밖으로 나갈 때 · 데스크탑 폭으로 넓어질 때
 * - 열려 있는 동안 뒤 화면은 스크롤되지 않습니다.
 */
import Link from "next/link";
import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { MAIN_MENU, ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";

interface MobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  tel: string;
  telHref: string;
}

export function MobileMenu({ open, onOpenChange, pathname, tel, telHref }: MobileMenuProps) {
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => onOpenChange(false);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const desktop = window.matchMedia("(min-width: 1024px)"); // lg
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      buttonRef.current?.focus();
      onOpenChange(false);
    };
    const handleResize = () => desktop.matches && onOpenChange(false);
    root.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", handleResize);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", handleResize);
    };
  }, [open, onOpenChange]);

  return (
    <div className="lg:hidden">
      {/* 아이콘 끝이 본문 여백선에 맞도록 버튼 안쪽 여백만큼 밖으로 냅니다. */}
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className="-mr-2 grid size-11 cursor-pointer place-items-center"
      >
        <Icon name={open ? "close" : "menu"} className="size-7" />
      </button>

      <nav
        id={panelId}
        aria-label="전체 메뉴"
        className={cn(
          "absolute inset-x-0 top-full flex h-[calc(100dvh-var(--spacing-header))] flex-col justify-between gap-10 overflow-y-auto overscroll-contain bg-white px-gutter pt-4 pb-10 text-gray-900 transition-[opacity,visibility] duration-300 ease-in-out motion-reduce:transition-none",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <ul>
          {MAIN_MENU.map((item) => {
            const active = pathname === item.section || pathname.startsWith(`${item.section}/`);
            return (
              <li key={item.href} className="flex py-3">
                <p className={cn("flex h-11 w-34 shrink-0 items-center text-label-l font-bold", active && "text-brand-primary")}>
                  {item.label}
                </p>
                <ul aria-label={`${item.label} 하위 메뉴`} className="flex-1">
                  {item.children.map((child) => {
                    const current = pathname === child.href;
                    return (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={current ? "page" : undefined}
                          onClick={close}
                          className={cn(
                            "flex h-11 items-center text-label-m focus-visible:-outline-offset-2",
                            current ? "font-bold text-brand-primary" : "text-gray-600",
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

        {/* 버튼을 누르면 메뉴도 닫습니다(이미 문의 페이지에 있을 때 포함). */}
        <div onClick={close} className="flex flex-col gap-3 md:flex-row">
          <Button href={ROUTES.support.inquiry} className="md:flex-1">
            견적·예약 문의
          </Button>
          <Button variant="outline-dark" icon={null} leadingIcon="call" href={telHref} className="md:flex-1">
            {tel}
          </Button>
        </div>
      </nav>
    </div>
  );
}
