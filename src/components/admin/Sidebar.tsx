"use client";

/**
 * 관리자 사이드바 — Figma 'Admin / Sidebar'
 * 데스크탑은 왼쪽에 고정하고, 모바일·태블릿은 위쪽 막대의 메뉴 버튼으로 펼칩니다.
 */
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/actions";
import { Icon, type IconName } from "@/components/common/Icon";
import { Logo } from "@/components/common/Logo";
import { ADMIN_ROUTES, type AdminMenuItem } from "@/constants/admin";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";

const ITEM_CLASS =
  "flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-label-m text-gray-300 transition-colors duration-300 hover:bg-gray-900 hover:text-white";

function ItemContent({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <>
      <Icon name={icon} className="size-5" />
      <span className="flex-1">{children}</span>
    </>
  );
}

interface SidebarProps {
  menu: AdminMenuItem[];
  newInquiries: number;
}

export function Sidebar({ menu, newInquiries }: SidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (section: string) =>
    section === ADMIN_ROUTES.dashboard ? pathname === section : pathname === section || pathname.startsWith(`${section}/`);

  return (
    <header className="flex flex-col bg-gray-950 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-70 lg:shrink-0 lg:gap-12 lg:overflow-y-auto lg:px-6 lg:py-8">
      <div className="flex items-center justify-between px-5 py-3 md:px-10 lg:p-0 lg:pl-4">
        <div className="flex flex-col lg:gap-2">
          <h1>
            <Link href={ADMIN_ROUTES.dashboard} className="block">
              <Logo />
            </Link>
          </h1>
          <p className="hidden text-eyebrow text-gray-300 lg:block">ADMIN CONSOLE</p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-nav"
          aria-label="관리자 메뉴"
          onClick={() => setOpen(!open)}
          className="-mr-3 grid size-12 place-items-center rounded-lg lg:hidden"
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>

      <div
        id="admin-nav"
        className={cn(
          "flex-1 flex-col justify-between gap-6 px-5 pt-2 pb-6 md:px-10 lg:flex lg:p-0",
          open ? "flex" : "hidden",
        )}
      >
        <nav aria-label="관리자 메뉴">
          <ul className="flex flex-col gap-1">
            {menu.map(({ label, href, section, icon }) => {
              const active = isActive(section);
              const count = href === ADMIN_ROUTES.inquiries ? newInquiries : 0;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(ITEM_CLASS, "aria-[current]:bg-gray-800 aria-[current]:text-white")}
                  >
                    <ItemContent icon={icon}>{label}</ItemContent>
                    {count > 0 && (
                      <span className="rounded-full bg-brand-primary px-2 text-label-s text-white">
                        <span className="sr-only">새 문의 </span>
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex flex-col gap-1 border-t border-gray-800 pt-6">
          <a href={ROUTES.home} target="_blank" className={ITEM_CLASS}>
            <ItemContent icon="open_in_new">
              홈페이지 바로가기<span className="sr-only"> (새 창)</span>
            </ItemContent>
          </a>
          <form action={logout}>
            <button type="submit" className={cn(ITEM_CLASS, "cursor-pointer")}>
              <ItemContent icon="logout">로그아웃</ItemContent>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
