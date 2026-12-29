/**
 * 공통 푸터 — Figma 'Footer' (로고·메뉴 / 회사 정보 / SNS·정책 링크)
 * SNS 버튼은 각 서비스의 브랜드 색과 로고(public/icons)를 씁니다. 색은 constants/site.ts의 SNS에서 바꿉니다.
 */
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import { MAIN_MENU, ROUTES } from "@/constants/routes";
import { COMPANY_NAME_EN } from "@/constants/site";
import { cn } from "@/lib/cn";
import { getCompany } from "@/lib/site";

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

export async function Footer() {
  const company = await getCompany();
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
                <Link href={item.href} className="text-label-s text-white opacity-85 hover:opacity-100 lg:text-label-m">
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
            <span className="block md:inline">{company.name}</span>
            <Divider />
            <span className="block md:inline">대표이사 {company.ceo}</span>
            <Divider />
            <span className="block md:inline">사업자등록번호 {company.businessNumber}</span>
          </p>
          <p>
            <span className="block lg:inline">{company.jibunAddress || company.roadAddress}</span>
            <span aria-hidden className="mx-2 hidden lg:inline">
              |
            </span>
            <span className="block whitespace-nowrap md:inline">T. {company.tel}</span>
            <Divider />
            {company.fax && (
              <>
                <span className="block whitespace-nowrap md:inline">F. {company.fax}</span>
                <Divider />
              </>
            )}
            <span className="block whitespace-nowrap md:inline">
              E. <a href={`mailto:${company.email}`}>{company.email}</a>
            </span>
          </p>
          <p className="opacity-70">© 2026 {COMPANY_NAME_EN} All rights reserved.</p>
        </address>

        <div className="flex flex-col gap-4 lg:items-end">
          <ul className="flex gap-3">
            {company.sns.map((sns) => (
              <li key={sns.href}>
                <a
                  href={sns.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${sns.label} (새 창)`}
                  className={cn(
                    "flex size-14 items-center justify-center overflow-hidden rounded-full transition-opacity hover:opacity-80",
                    sns.color,
                  )}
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
