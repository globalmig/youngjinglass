import type { Metadata } from "next";
import { Button } from "@/components/common/Button";
import { Breadcrumb } from "@/components/user/Breadcrumb";
import { ContactSection } from "@/components/user/ContactSection";
import { Pagination } from "@/components/common/Pagination";
import { WorkCard } from "@/components/user/WorkCard";
import { WorkFilterForm } from "@/components/user/works/WorkFilterForm";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";
import { getWorks, parseWorkFilter, workHref } from "@/lib/works";

export const metadata: Metadata = {
  title: "작업 사례",
  description: "벤츠·BMW·아우디·지프 등 영진안전유리가 직접 교환한 수입차 전면유리·후면유리 작업 사례를 소개합니다.",
};

// 작업 사례 목록 (Figma 페이지별 디자인 > desktop-works 218:933)
// 애니메이션(Figma 주석): 소개 문구 group order 1
export default async function WorksPage({ searchParams }: PageProps<"/works">) {
  const filter = parseWorkFilter(await searchParams);
  const { works, total, totalPages, page } = await getWorks(filter);
  const current = { ...filter, page };

  return (
    <main id="main">
      <MotionScope className="px-gutter pt-16 pb-12 md:pt-24 md:pb-16 lg:pt-38 lg:pb-24">
        <Reveal preset="group" order={1} className="flex flex-col items-start gap-3 lg:gap-4">
          <RevealItem>
            <Breadcrumb items={[{ label: "작업 사례", current: true }]} />
          </RevealItem>
          <RevealItem as="h2" className="text-heading-1 text-gray-900">
            작업 사례
          </RevealItem>
          <RevealItem as="p" className="text-body-l text-gray-600">
            영진안전유리가 직접 교환한 수입차 유리 작업을 소개합니다.
          </RevealItem>
        </Reveal>
      </MotionScope>

      <section
        aria-label="작업 사례 목록"
        className="flex flex-col items-center gap-10 border-t border-gray-200 px-gutter pt-10 pb-section lg:pt-16"
      >
        <div className="flex w-full flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p role="status" className="text-body-s text-gray-900">
            전체 <strong>{total.toLocaleString("ko-KR")}</strong>건
          </p>
          {/* key: 뒤로 가기·초기화로 조건이 바뀌면 입력칸도 새 값으로 맞춥니다. */}
          <WorkFilterForm key={`${filter.brand}|${filter.q}`} brand={filter.brand} q={filter.q} />
        </div>

        {works.length > 0 ? (
          <ul className="grid w-full gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-max-4 lg:gap-y-16">
            {works.map((work, i) => (
              <li key={work.id} className="min-w-0">
                <WorkCard
                  href={workHref(current, work.id)}
                  image={work.cover}
                  brand={work.brand}
                  title={work.title}
                  date={work.date}
                  sizes="(min-width: 1024px) min(33vw, 342px), (min-width: 768px) 50vw, 100vw"
                  priority={i < 4}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-6 py-20 text-center">
            <p className="text-body-m text-gray-600">조건에 맞는 작업 사례가 없습니다.</p>
            <Button variant="outline-dark" icon={null} href={ROUTES.works}>
              전체 보기
            </Button>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} hrefOf={(n) => workHref({ ...filter, page: n })} />
      </section>
      <ContactSection />
    </main>
  );
}
