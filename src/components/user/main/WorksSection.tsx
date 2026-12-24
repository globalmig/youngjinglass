/**
 * 메인 Works — Figma 'Works' (제목 + 더보기 / 작업 사례 카드 3개)
 * 애니메이션(Figma 주석): 섹션 group order 1(제목·버튼 → 카드 목록 순차)
 * 작업 사례 게시판의 최신 글 3개를 불러옵니다.
 */
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { WorkCard } from "@/components/user/WorkCard";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";
import { getLatestWorks } from "@/lib/works";

export async function WorksSection() {
  const works = await getLatestWorks(3);

  return (
    <MotionScope className="flex flex-col gap-10 bg-gray-50 px-gutter py-section lg:gap-16">
      {/* contents: 레이아웃은 섹션(flex)이 그대로 맡고, 이 요소는 자식 순차 재생만 관리합니다. */}
      <Reveal preset="group" order={1} className="contents">
        <RevealItem className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle
            eyebrow="WORKS"
            title={["현장에서 증명하는", "영진의 작업 사례"]}
            description="공식 서비스센터와 같은 기준으로 시공한 최근 작업을 소개합니다."
          />
          <Button variant="outline-dark" size="s" href={ROUTES.works}>
            작업 사례 더보기
          </Button>
        </RevealItem>
        <RevealItem as="ul" className="grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {works.map((work) => (
            <li key={work.id} className="min-w-0">
              <WorkCard
                href={`${ROUTES.works}/${work.id}`}
                image={work.cover}
                brand={work.brand}
                title={work.title}
                date={work.date}
              />
            </li>
          ))}
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
