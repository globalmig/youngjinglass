import type { Metadata } from "next";
import Form from "next/form";
import { Button } from "@/components/common/Button";
import { NoticeList } from "@/components/user/notice/NoticeList";
import { Pagination } from "@/components/common/Pagination";
import { SearchField } from "@/components/common/SearchField";
import { SupportTitle } from "@/components/user/SupportTitle";
import { ROUTES } from "@/constants/routes";
import { readPage, readParam } from "@/lib/db";
import { getNotice, getNotices, noticeHref } from "@/lib/notices";

export const metadata: Metadata = {
  title: "공지사항",
  description: "영진안전유리의 휴무일, 영업시간 변경 등 방문과 예약에 필요한 소식을 알려 드립니다.",
};

// 공지사항 (Figma 페이지별 디자인 > desktop-notice 265:1617, 공지 창 267:1749)
// 주소: ?q=검색어 &page=쪽 &id=열린 공지
export default async function NoticePage({ searchParams }: PageProps<"/support/notice">) {
  const params = await searchParams;
  const q = readParam(params, "q").slice(0, 50);
  const { notices, total, totalPages, page, offset } = await getNotices(q, readPage(params));

  const id = Number(readParam(params, "id"));
  const shared =
    Number.isSafeInteger(id) && id > 0 && !notices.some((notice) => notice.id === id) ? await getNotice(id) : null;

  return (
    <main id="main">
      <SupportTitle title="공지사항" />

      {/* 최소 높이: Figma 주석 height: 100vh (헤더를 뺀 화면 높이) */}
      <div className="flex flex-col gap-8 border-t border-gray-200 px-gutter pt-10 pb-16 lg:min-h-[calc(100svh-var(--spacing-header))] lg:flex-row lg:justify-between lg:gap-0 lg:pt-16">
        <div className="flex flex-col gap-3 lg:w-grid-3 lg:gap-4">
          <h3 className="text-heading-3 text-gray-900">
            방문 전
            <br />꼭 확인해 주세요
          </h3>
          <p className="text-body-m text-gray-600">
            휴무일과 영업시간 변경 등 방문·예약에 필요한 소식을 알려 드립니다.
          </p>
        </div>

        <section aria-label="공지 목록" className="flex flex-col gap-6 lg:w-grid-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p role="status" className="text-label-m text-gray-900">
              전체 {total.toLocaleString("ko-KR")}건
            </p>
            {/* key: 뒤로 가기·전체 보기로 검색어가 바뀌면 입력칸도 맞춥니다. */}
            <Form key={q} action={ROUTES.support.notice} scroll={false} role="search">
              <SearchField label="공지 제목 검색" placeholder="제목으로 검색하세요" defaultValue={q} />
            </Form>
          </div>

          <NoticeList
            items={notices.map((notice, i) => ({
              ...notice,
              number: total - offset - i,
              href: noticeHref({ q, page }, notice.id),
            }))}
            listHref={noticeHref({ q, page })}
            shared={shared}
          />

          {total === 0 && (
            <div className="flex flex-col items-center gap-6 py-14 text-center">
              <p className="text-body-m text-gray-600">
                {q ? "검색어에 맞는 공지가 없습니다." : "등록된 공지가 없습니다."}
              </p>
              {q && (
                <Button variant="outline-dark" icon={null} href={ROUTES.support.notice}>
                  전체 보기
                </Button>
              )}
            </div>
          )}

          <div className="flex justify-center pt-6 empty:hidden">
            <Pagination page={page} totalPages={totalPages} hrefOf={(n) => noticeHref({ q, page: n })} />
          </div>
        </section>
      </div>
    </main>
  );
}
