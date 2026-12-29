/** 관리자 대시보드 — Figma admin-dashboard: 상태별 건수 · 최근 문의 6건 · 오늘 확정된 일정 */
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Icon } from "@/components/common/Icon";
import { ADMIN_MENU, ADMIN_ROUTES, adminTitle } from "@/constants/admin";
import { cn } from "@/lib/cn";
import {
  carLabel,
  getRecentInquiries,
  getSchedule,
  getStatusCounts,
  inquiriesHref,
  maskPhone,
  methodLabel,
  toKoreanDate,
  typeLabel,
  type InquirySummary,
} from "@/lib/admin/inquiries";
import { canAccess, requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: adminTitle("대시보드") };

const RECENT_COUNT = 6;

export default async function DashboardPage() {
  const admin = await requireAdmin();
  // 대시보드에는 고객 정보가 나옵니다. 문의 권한이 없는 계정은 쓸 수 있는 첫 메뉴로 보냅니다.
  if (!canAccess(admin, "inquiries")) {
    const first = ADMIN_MENU.find(({ access }) => canAccess(admin, access));
    if (first) redirect(first.href);
    return <PageHeader title="사용할 수 있는 메뉴가 없습니다" path="안내" description="최고 관리자에게 메뉴 권한을 요청해 주세요." />;
  }

  const now = new Date();
  const [stats, recent, schedule] = await Promise.all([
    getStatusCounts(),
    getRecentInquiries(RECENT_COUNT),
    getSchedule(toKoreanDate(now)),
  ]);
  const today = now.toLocaleDateString("ko-KR", { dateStyle: "full", timeZone: "Asia/Seoul" });

  return (
    <>
      <PageHeader title="대시보드" description={`${today} · 새로 들어온 문의와 오늘 작업 일정을 확인하세요.`} />

      <ul aria-label="진행 상태별 문의" className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {stats.map(({ value, label, total }) => (
          <li key={value}>
            <Link
              href={inquiriesHref({ status: value })}
              className="flex flex-col gap-2 rounded-2xl bg-white p-5 inset-ring inset-ring-transparent transition-shadow duration-300 hover:inset-ring-gray-300 lg:p-6"
            >
              <span className="flex items-center justify-between text-label-m text-gray-600">
                {label}
                <Icon name="chevron_right" className="size-5 text-gray-900" />
              </span>
              <span className="flex items-baseline gap-1 text-gray-600">
                <strong className={cn("text-heading-4", value === "received" ? "text-brand-primary" : "text-gray-900")}>
                  {total.toLocaleString("ko-KR")}
                </strong>
                건
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* 두 칸을 나란히 놓을 폭이 안 되면 일정이 아래로 내려갑니다. */}
      <div className="flex flex-wrap gap-6">
        <section
          aria-labelledby="recent-title"
          className="min-w-0 flex-[999_1_100%] overflow-hidden rounded-2xl bg-white lg:flex-[999_1_46rem]"
        >
          <div className="flex items-center justify-between p-6">
            <h3 id="recent-title" className="text-title-2">
              최근 문의
            </h3>
            <Link href={ADMIN_ROUTES.inquiries} className="flex items-center gap-1 text-label-s text-gray-600 hover:text-gray-900">
              전체 보기
              <Icon name="chevron_right" className="size-5" />
            </Link>
          </div>
          <RecentTable inquiries={recent} />
        </section>

        <section
          aria-labelledby="schedule-title"
          className="flex min-w-0 flex-[1_1_100%] flex-col gap-4 rounded-2xl bg-white p-6 lg:flex-[1_1_clamp(20rem,25vw,30rem)]"
        >
          <div className="flex items-center justify-between">
            <h3 id="schedule-title" className="text-title-2">
              오늘 일정
            </h3>
            <p className="text-label-m text-brand-primary">{schedule.length}건</p>
          </div>
          {schedule.length > 0 ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
              {schedule.map((item) => (
                <li key={item.id}>
                  <Link
                    href={inquiriesHref({}, item.id)}
                    className="flex h-full gap-5 rounded-lg bg-gray-50 p-5 transition-colors duration-300 hover:bg-gray-200"
                  >
                    <time dateTime={item.reservedAt ?? undefined} className="w-16 shrink-0 text-title-2 text-brand-primary">
                      {item.reservedAt?.slice(11)}
                    </time>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-label-m">{carLabel(item)}</span>
                      <span className="text-caption text-gray-600">
                        {[item.name, maskPhone(item.phone)].filter(Boolean).join(" · ")}
                      </span>
                      <span className={cn("text-label-s", item.method === "mobile" ? "text-brand-primary" : "text-gray-600")}>
                        {[methodLabel(item), item.region].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-gray-600">오늘 확정된 일정이 없습니다.</p>
          )}
        </section>
      </div>
    </>
  );
}

function RecentTable({ inquiries }: { inquiries: InquirySummary[] }) {
  if (inquiries.length === 0) {
    return <p className="border-t border-gray-200 px-6 py-16 text-center text-gray-600">아직 접수된 문의가 없습니다.</p>;
  }
  // 모바일은 두 줄 목록(차종·상태 / 종류·이름·접수일), 태블릿부터 표로 보여 줍니다.
  return (
    <table className="block w-full table-fixed text-left text-caption text-gray-600 md:table">
      <thead className="hidden border-y border-gray-200 bg-gray-50 text-label-s md:table-header-group">
        <tr className="*:py-4 *:pr-[clamp(1rem,1.25vw,1.5rem)] *:font-medium *:first:pl-6">
          <th scope="col" className="w-[clamp(6.5rem,7.5vw,9rem)]">
            문의 종류
          </th>
          <th scope="col" className="w-[clamp(5rem,5vw,6rem)]">
            이름
          </th>
          <th scope="col">차종 · 교환 부위</th>
          <th scope="col" className="w-[clamp(5rem,6.25vw,7.5rem)]">
            받는 방법
          </th>
          <th scope="col" className="w-[clamp(6rem,6.25vw,7.5rem)]">
            접수일
          </th>
          <th scope="col" className="w-[clamp(7.5rem,7.08vw,8.5rem)]">
            상태
          </th>
        </tr>
      </thead>
      <tbody className="block border-t border-gray-200 md:table-row-group md:border-t-0">
        {inquiries.map((item) => (
          <tr
            key={item.id}
            className="relative flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-gray-200 px-6 py-4 transition-colors duration-300 last:border-b-0 hover:bg-gray-50 md:table-row md:*:py-5 md:*:pr-[clamp(1rem,1.25vw,1.5rem)] md:*:first:pl-6"
          >
            <td className="order-3 text-label-s text-brand-primary">
              {/* 링크를 행 전체로 넓혀 어디를 눌러도 상세로 이동합니다. */}
              <Link href={inquiriesHref({}, item.id)} className="after:absolute after:inset-0">
                {typeLabel(item)}
                <span className="sr-only"> 상세 보기</span>
              </Link>
            </td>
            <td className="order-4 min-w-0 truncate">{item.name || "-"}</td>
            <td className="order-1 w-[calc(100%-7.5rem)] truncate text-body-s text-gray-900 md:w-auto">{carLabel(item)}</td>
            <td className="hidden md:table-cell">{methodLabel(item)}</td>
            <td className="order-5 ml-auto whitespace-nowrap">{toKoreanDate(item.createdAt).replaceAll("-", ".")}</td>
            <td className="order-2 ml-auto">
              <StatusBadge status={item.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
