"use client";

/**
 * 플로팅 문의 버튼 — Figma 'floating-contact' (접힘 / 펼침), 모든 사용자 페이지의 오른쪽 아래에 고정
 * - 버튼을 누르면 패널이 위로 펼쳐지고(up + fade), + 아이콘이 45도 돌아 닫기(×)로 바뀝니다. 속도는 헤더 메뉴와 같은 0.3s입니다.
 * - 닫기: 닫기 버튼 · 바깥 영역 클릭 · Esc · 페이지 이동
 * - 전화번호와 SNS 주소는 관리자 '회사 정보'의 값이며, 주소가 없는 SNS는 표시하지 않습니다.
 * - lg 미만에서는 펼쳤을 때 화면을 어둡게 덮습니다.
 */
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import type { Company } from "@/lib/site";

/** SNS 로고 크기는 푸터의 56px 버튼 기준이라, 48px 원에 맞게 줄입니다. */
const LOGO_SCALE = 0.8;

const TRANSITION = "duration-300 ease-in-out motion-reduce:transition-none";
const SHADOW = "shadow-[0_8px_32px_rgb(10_10_13/0.2)]";

type FloatingContactProps = Pick<Company, "mainTel" | "telHref" | "sns">;

export function FloatingContact({ mainTel, telHref, sns }: FloatingContactProps) {
  const pathname = usePathname();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  /** 패널을 펼친 페이지의 주소. 다른 페이지로 이동하면 닫습니다. */
  const [openPath, setOpenPath] = useState<string | null>(null);
  if (openPath !== null && openPath !== pathname) setOpenPath(null);
  const open = openPath === pathname;
  const close = () => setOpenPath(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenPath(null);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // 숨겨질 패널에 있던 포커스를 버튼으로 돌려놓습니다.
      if (rootRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
      setOpenPath(null);
    };
    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <div
        aria-hidden
        onClick={close}
        className={cn(
          "fixed inset-0 z-50 bg-gray-900/60 transition-[opacity,visibility] lg:hidden",
          TRANSITION,
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      />
      {/* 화면에는 패널이 위에 있지만, Tab 순서는 버튼 → 패널입니다. 접혀 있을 때 빈 자리가 클릭을 막지 않게 합니다. */}
      <div
        ref={rootRef}
        className="pointer-events-none fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 flex flex-col-reverse items-end gap-4 md:right-10 md:bottom-10"
      >
        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? "빠른 문의 닫기" : "빠른 문의 열기"}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpenPath(open ? null : pathname)}
          className={cn(
            "pointer-events-auto grid size-14 shrink-0 cursor-pointer place-items-center rounded-full bg-gray-900 text-white transition-colors hover:bg-gray-800 md:size-16",
            SHADOW,
          )}
        >
          <Icon name="add" className={cn("transition-transform", TRANSITION, open && "rotate-45")} />
        </button>

        <div
          id={panelId}
          role="group"
          aria-label="빠른 문의"
          className={cn(
            "flex max-h-[calc(100svh-7rem)] w-90 max-w-[calc(100vw-2.5rem)] flex-col gap-8 overflow-y-auto overscroll-contain rounded-3xl border border-gray-200 bg-white p-6 transition-[opacity,visibility,translate]",
            TRANSITION,
            SHADOW,
            open ? "pointer-events-auto visible opacity-100" : "invisible translate-y-5 opacity-0",
          )}
        >
          <div className="flex flex-col gap-3">
            <a
              href={telHref}
              className="flex items-center gap-4 rounded-2xl bg-gray-50 p-4 transition-colors hover:bg-gray-200"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gray-900 text-white">
                <Icon name="call" />
              </span>
              <span className="flex flex-col">
                <span className="text-caption text-gray-600">전화 문의</span>
                <span className="text-2xl font-bold whitespace-nowrap">{mainTel}</span>
              </span>
            </a>
            {/* 이미 문의 페이지에 있을 때는 주소가 그대로라, 누르면 직접 닫습니다. */}
            <div onClick={close} className="flex flex-col">
              <Button variant="dark" href={ROUTES.support.inquiry}>
                견적·예약 문의
              </Button>
            </div>
          </div>

          {sns.length > 0 && (
            <ul className="flex border-t border-gray-200 pt-8">
              {sns.map((item) => (
                <li key={item.key} className="flex-1">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.label} (새 창)`}
                    className="flex flex-col items-center gap-2 text-caption whitespace-nowrap transition-opacity hover:opacity-80"
                  >
                    <span className={cn("grid size-12 place-items-center overflow-hidden rounded-full", item.color)}>
                      <Image
                        src={item.icon}
                        alt=""
                        width={Math.round(item.size * LOGO_SCALE)}
                        height={Math.round(item.size * LOGO_SCALE)}
                        unoptimized
                      />
                    </span>
                    {item.shortLabel}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
