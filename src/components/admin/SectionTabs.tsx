/** 한 메뉴 안의 화면 전환 — Figma 'Section Tabs'. 탭마다 주소가 다릅니다. */
import Link from "next/link";

interface SectionTabsProps {
  label: string;
  tabs: readonly { label: string; href: string }[];
  /** 현재 탭 이름 */
  current: string;
}

export function SectionTabs({ label, tabs, current }: SectionTabsProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              aria-current={tab.label === current ? "page" : undefined}
              className="flex h-12 items-center rounded-full bg-white px-5 text-label-s text-gray-900 inset-ring inset-ring-gray-200 transition-colors duration-300 hover:bg-gray-50 aria-[current]:bg-gray-900 aria-[current]:text-white aria-[current]:inset-ring-gray-900"
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
