/** 게시물 관리 > 공지사항 — Figma admin-notices */
import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { deleteNotices } from "@/app/admin/(console)/posts/actions";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { EmptyList } from "@/components/admin/EmptyList";
import { PostsHeader } from "@/components/admin/posts/PostsHeader";
import { Button } from "@/components/common/Button";
import { FilterForm } from "@/components/common/FilterForm";
import { Pagination } from "@/components/common/Pagination";
import { SearchField } from "@/components/common/SearchField";
import { ADMIN_ROUTES, adminTitle } from "@/constants/admin";
import { getAdminNotices, noticesHref, parseAdminNoticeFilter, POSTS_PER_PAGE } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: adminTitle("공지사항") };

const COLUMNS: DataColumn[] = [
  {
    label: "구분",
    width: "w-30",
    cell: "col-start-2 row-start-2 flex gap-3 text-label-s text-brand-primary lg:table-cell",
  },
  { label: "제목", cell: "col-start-2 row-start-1 min-w-0 text-body-s text-gray-900 lg:truncate" },
  { label: "작성일", width: "w-30", cell: "hidden whitespace-nowrap lg:table-cell" },
];

export default async function AdminNoticesPage({ searchParams }: PageProps<"/admin/posts/notices">) {
  await requireAdmin("posts");
  const filter = parseAdminNoticeFilter(await searchParams);
  const { notices, total, totalPages, page } = await getAdminNotices(filter);
  const current = { ...filter, page };

  return (
    <>
      <PostsHeader
        tab="공지사항"
        actions={
          <Button href={noticesHref(current, "new")} icon={null} leadingIcon="add">
            새 공지 등록
          </Button>
        }
      />

      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <p className="text-label-m text-gray-900">전체 {total.toLocaleString("ko-KR")}건</p>
          <FilterForm key={filter.q} action={ADMIN_ROUTES.notices}>
            <SearchField label="제목으로 검색" placeholder="제목으로 검색" defaultValue={filter.q} inputClassName="h-12" />
          </FilterForm>
        </div>

        {notices.length > 0 ? (
          <DataTable
            key={noticesHref(current)}
            columns={COLUMNS}
            rows={notices.map(({ id, title, pinned, date }) => ({
              id,
              name: title,
              editHref: noticesHref(current, id),
              cells: [
                <Fragment key="pinned">
                  {pinned === 1 && <span>상단 고정</span>}
                  <span className="font-normal text-gray-600 lg:hidden">{date.replaceAll("-", ".")}</span>
                </Fragment>,
                <Link key="title" href={noticesHref(current, id)} className="after:absolute after:inset-0">
                  {title}
                </Link>,
                date.replaceAll("-", "."),
              ],
            }))}
            noun="공지"
            deleteNote="홈페이지에서 바로 사라지며, 되돌릴 수 없습니다."
            deleteAction={deleteNotices}
            total={total}
            perPage={POSTS_PER_PAGE}
            minWidth="lg:min-w-[37.5rem]"
          >
            <Pagination page={page} totalPages={totalPages} hrefOf={(n) => noticesHref({ ...filter, page: n })} />
          </DataTable>
        ) : (
          <EmptyList noun="공지가" resetHref={Boolean(filter.q) && ADMIN_ROUTES.notices} />
        )}
      </div>
    </>
  );
}
