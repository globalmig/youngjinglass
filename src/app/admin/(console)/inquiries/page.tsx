/** 문의 · 예약 목록 — Figma admin-inquiries: 상태 탭 · 종류 선택 · 검색 · 선택 삭제 */
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyList } from "@/components/admin/EmptyList";
import { InquiryTable } from "@/components/admin/inquiries/InquiryTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { Button } from "@/components/common/Button";
import { FilterForm, FilterSelect } from "@/components/common/FilterForm";
import { Pagination } from "@/components/common/Pagination";
import { SearchField } from "@/components/common/SearchField";
import { ADMIN_ROUTES, adminTitle } from "@/constants/admin";
import { getInquiries, inquiriesHref, parseInquiryFilter } from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";
import { INQUIRY_TYPES } from "@/lib/inquiry";

export const metadata: Metadata = { title: adminTitle("문의 · 예약 관리") };

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdmin("inquiries");
  const filter = parseInquiryFilter(await searchParams);
  const { rows, counts, all, total, totalPages, page } = await getInquiries(filter);
  const current = { ...filter, page };
  const tabs = [{ value: undefined, label: "전체", total: all }, ...counts];
  const filtered = Boolean(filter.status || filter.type || filter.q);

  return (
    <>
      <PageHeader
        title="문의 · 예약 관리"
        description="홈페이지·내방·유선으로 받은 문의를 확인하고 진행 상태와 일정을 관리합니다."
        actions={
          <Button href={inquiriesHref(current, "new")} icon={null} leadingIcon="add">
            문의 추가
          </Button>
        }
      />

      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <nav aria-label="진행 상태">
            <ul className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <li key={tab.label}>
                  <Link
                    href={inquiriesHref({ ...filter, status: tab.value, page: 1 })}
                    aria-current={tab.value === filter.status ? "page" : undefined}
                    className="flex h-12 items-center gap-2 rounded-full px-4 text-label-s text-gray-900 inset-ring inset-ring-gray-200 transition-colors duration-300 hover:bg-gray-50 aria-[current]:bg-gray-900 aria-[current]:text-white aria-[current]:inset-ring-gray-900"
                  >
                    {tab.label}
                    <span className="font-normal opacity-75">{tab.total.toLocaleString("ko-KR")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* key: 뒤로 가기·초기화로 조건이 바뀌면 입력칸도 새 값으로 맞춥니다. */}
          <FilterForm key={`${filter.status}|${filter.type}|${filter.q}`} action={ADMIN_ROUTES.inquiries}>
            <input type="hidden" name="status" value={filter.status ?? ""} />
            <FilterSelect
              name="type"
              label="문의 종류"
              defaultValue={filter.type ?? ""}
              className="md:w-45"
              selectClassName="h-12 text-label-s"
            >
              <option value="">모든 문의 종류</option>
              {INQUIRY_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </FilterSelect>
            <SearchField
              label="이름 · 연락처 · 차종 검색"
              placeholder="이름 · 연락처 · 차종 검색"
              defaultValue={filter.q ?? ""}
              inputClassName="h-12"
            />
          </FilterForm>
        </div>

        {rows.length > 0 ? (
          <InquiryTable key={inquiriesHref(current)} rows={rows} total={total}>
            <Pagination page={page} totalPages={totalPages} hrefOf={(n) => inquiriesHref({ ...filter, page: n })} />
          </InquiryTable>
        ) : (
          <EmptyList noun="문의가" resetHref={filtered && ADMIN_ROUTES.inquiries} />
        )}
      </div>
    </>
  );
}
