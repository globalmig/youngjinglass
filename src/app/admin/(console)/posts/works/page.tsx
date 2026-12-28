/** 게시물 관리 > 작업 사례 — Figma admin-works */
import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { deleteWorks } from "@/app/admin/(console)/posts/actions";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { EmptyList } from "@/components/admin/EmptyList";
import { PostsHeader } from "@/components/admin/posts/PostsHeader";
import { WorkNoticeButton } from "@/components/admin/posts/WorkNoticeButton";
import { Button } from "@/components/common/Button";
import { FilterForm, FilterSelect } from "@/components/common/FilterForm";
import { MediaImage } from "@/components/common/MediaImage";
import { Pagination } from "@/components/common/Pagination";
import { SearchField } from "@/components/common/SearchField";
import { ADMIN_ROUTES, adminTitle } from "@/constants/admin";
import { OTHER_BRAND, WORK_BRANDS } from "@/constants/works";
import { getAdminWorks, parseAdminWorkFilter, POSTS_PER_PAGE, worksHref } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";
import { GLASS_PARTS } from "@/lib/inquiry";
import { getWorkNotice } from "@/lib/works";

export const metadata: Metadata = { title: adminTitle("작업 사례") };

const COLUMNS: DataColumn[] = [
  { label: "사진", width: "w-27", cell: "hidden lg:table-cell" },
  {
    label: "브랜드",
    width: "w-[clamp(6.5rem,7.5vw,9rem)]",
    cell: "col-start-2 row-start-2 flex min-w-0 gap-3 text-label-s text-brand-primary lg:table-cell lg:truncate",
  },
  { label: "제목", cell: "col-start-2 row-start-1 min-w-0 text-body-s text-gray-900 lg:truncate" },
  { label: "교환 부위", width: "w-[clamp(6rem,7.5vw,9rem)]", cell: "hidden truncate lg:table-cell" },
  { label: "작성일", width: "w-[clamp(6rem,6.25vw,7.5rem)]", cell: "hidden whitespace-nowrap lg:table-cell" },
];

export default async function AdminWorksPage({ searchParams }: PageProps<"/admin/posts/works">) {
  await requireAdmin("posts");
  const filter = parseAdminWorkFilter(await searchParams);
  const [{ works, total, totalPages, page }, notice] = await Promise.all([
    getAdminWorks(filter),
    getWorkNotice(),
  ]);
  const current = { ...filter, page };
  const select = { className: "md:w-45", selectClassName: "h-12 text-label-s" };

  return (
    <>
      <PostsHeader
        tab="작업 사례"
        actions={
          <>
            <WorkNoticeButton title={notice?.title ?? ""} body={notice?.body ?? ""} />
            <Button href={worksHref(current, "new")} icon={null} leadingIcon="add">
              새 작업 사례 등록
            </Button>
          </>
        }
      />

      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <p className="text-label-m text-gray-900">전체 {total.toLocaleString("ko-KR")}건</p>
          {/* key: 뒤로 가기·초기화로 조건이 바뀌면 입력칸도 새 값으로 맞춥니다. */}
          <FilterForm key={`${filter.brand}|${filter.part}|${filter.q}`} action={ADMIN_ROUTES.posts}>
            <FilterSelect name="brand" label="브랜드" defaultValue={filter.brand} {...select}>
              <option value="">모든 브랜드</option>
              {WORK_BRANDS.map((brand) => (
                <option key={brand}>{brand}</option>
              ))}
              <option value={OTHER_BRAND.value}>{OTHER_BRAND.label}</option>
            </FilterSelect>
            <FilterSelect name="part" label="교환 부위" defaultValue={filter.part} {...select}>
              <option value="">모든 교환 부위</option>
              {GLASS_PARTS.map((part) => (
                <option key={part}>{part}</option>
              ))}
            </FilterSelect>
            <SearchField label="제목으로 검색" placeholder="제목으로 검색" defaultValue={filter.q} inputClassName="h-12" />
          </FilterForm>
        </div>

        {works.length > 0 ? (
          <DataTable
            key={worksHref(current)}
            columns={COLUMNS}
            rows={works.map(({ id, brand, title, cover, parts, date }) => ({
              id,
              name: title,
              editHref: worksHref(current, id),
              cells: [
                <MediaImage
                  key="cover"
                  src={cover}
                  alt=""
                  width={84}
                  height={54}
                  sizes="84px"
                  className="h-13.5 w-21 rounded-sm bg-gray-200 object-cover"
                />,
                <Fragment key="brand">
                  {brand}
                  <span className="font-normal text-gray-600 lg:hidden">{date.replaceAll("-", ".")}</span>
                </Fragment>,
                <Link key="title" href={worksHref(current, id)} className="after:absolute after:inset-0">
                  {title}
                </Link>,
                parts.join(", "),
                date.replaceAll("-", "."),
              ],
            }))}
            noun="작업 사례"
            deleteNote="홈페이지에서 바로 사라지고 사진도 함께 지워지며, 되돌릴 수 없습니다."
            deleteAction={deleteWorks}
            total={total}
            perPage={POSTS_PER_PAGE}
            minWidth="lg:min-w-[49.5rem]"
            rowPadding="lg:*:py-3"
          >
            <Pagination page={page} totalPages={totalPages} hrefOf={(n) => worksHref({ ...filter, page: n })} />
          </DataTable>
        ) : (
          <EmptyList
            noun="작업 사례가"
            resetHref={Boolean(filter.brand || filter.part || filter.q) && ADMIN_ROUTES.posts}
          />
        )}
      </div>
    </>
  );
}
