/**
 * 공통 푸터 — Figma 'Footer' (로고·메뉴 / 회사 정보 / SNS·정책 링크)
 * SNS 아이콘은 Figma의 단순화한 임시 SVG(public/icons)입니다. 공식 에셋을 받으면 같은 파일명으로 교체합니다.
 */
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import { MAIN_MENU, ROUTES } from "@/constants/routes";
import { COMPANY, SNS } from "@/constants/site";

const POLICY_LINKS = [
  { label: "개인정보처리방침", href: ROUTES.privacy, strong: true },
  { label: "이용약관", href: ROUTES.terms },
  { label: "이메일무단수집거부", href: ROUTES.noEmailCollection },
];

const Divider = () => (
  <span aria-hidden className="mx-2 hidden md:inline">
    |
  </span>
);

export function Footer() {
  return (
    <footer className="flex flex-col gap-10 bg-gray-950 px-gutter pt-16 pb-12 lg:gap-12 lg:pt-24 lg:pb-16">
      <div className="flex flex-col gap-8 border-b border-gray-800 pb-10 lg:flex-row lg:items-center lg:justify-between lg:pb-12">
        <Link href={ROUTES.home} className="self-start">
          <Logo />
        </Link>
        <nav aria-label="푸터 메뉴">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 lg:gap-12">
            {MAIN_MENU.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-label-m text-white opacity-85 hover:opacity-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col-reverse gap-8 lg:flex-row lg:items-end lg:justify-between">
        <address className="flex flex-col gap-2 text-caption text-gray-400 not-italic">
          <p>
            <span className="block md:inline">{COMPANY.name}</span>
            <Divider />
            <span className="block md:inline">대표이사 {COMPANY.ceo}</span>
            <Divider />
            <span className="block md:inline">사업자등록번호 {COMPANY.businessNumber}</span>
          </p>
          <p>
            <span className="block lg:inline">{COMPANY.address}</span>
            <span aria-hidden className="mx-2 hidden lg:inline">
              |
            </span>
            <span className="block whitespace-nowrap md:inline">T. {COMPANY.telDisplay}</span>
            <Divider />
            <span className="block whitespace-nowrap md:inline">F. {COMPANY.fax}</span>
            <Divider />
            <span className="block whitespace-nowrap md:inline">
              E. <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </span>
          </p>
          <p className="opacity-70">© 2026 {COMPANY.nameEn} All rights reserved.</p>
        </address>

        <div className="flex flex-col gap-4 lg:items-end">
          <ul className="flex gap-3">
            {Object.values(SNS).map((sns) => (
              <li key={sns.href}>
                <a
                  href={sns.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${sns.label} (새 창)`}
                  className="flex size-10 items-center justify-center rounded-full bg-gray-800 transition-colors hover:bg-brand-primary"
                >
                  <Image src={sns.icon} alt="" width={sns.size} height={sns.size} unoptimized />
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex gap-6">
            {POLICY_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={link.strong ? "text-label-s text-white" : "text-caption text-gray-400 hover:text-white"}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
