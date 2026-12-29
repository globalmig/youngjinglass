/**
 * 하위 페이지 이동 탭 — Figma 'Sub Tab' (현재 페이지만 진한 글자 + 밑줄)
 *   <SubTab label="유리교환 서비스" items={SERVICE_MENU} current={ROUTES.services.why} />
 * 모바일·태블릿에서는 스크롤해도 헤더 아래에 고정됩니다. (페이지의 <main> 바로 아래에 둬야 끝까지 고정됩니다)
 * 화면보다 넓어지면 가로로 스크롤됩니다.
 */
import Link from "next/link";
import { cn } from "@/lib/cn";

interface SubTabProps {
  /** 스크린리더용 이름 */
  label: string;
  items: readonly { label: string; href: string }[];
  current: string;
}

export function SubTab({ label, items, current }: SubTabProps) {
  return (
    <nav aria-label={label} className="sticky top-header z-40 overflow-x-auto border-b border-gray-200 bg-white lg:static">
      <ul className="mx-auto flex w-max md:gap-4 lg:gap-8">
        {items.map((item) => {
          const active = item.href === current;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block border-b-2 px-3 py-4 text-label-m whitespace-nowrap transition-colors duration-300 focus-visible:-outline-offset-2 md:px-6 md:py-5 lg:px-8 lg:py-6 lg:text-label-l",
                  active ? "border-gray-900 text-gray-900" : "border-transparent text-gray-400 hover:text-gray-900",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
