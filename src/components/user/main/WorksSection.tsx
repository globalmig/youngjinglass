/**
 * 메인 Works — Figma 'Works' (제목 + 더보기 / 작업 사례 카드 3개)
 * 애니메이션(Figma 주석): 제목 묶음 group order 1 / 버튼 single order 2 / 카드 목록 group order 3
 * 지금은 고정 데이터입니다. 관리자 게시판을 만들면 최근 게시물 3개를 불러오도록 바꿉니다.
 */
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { WorkCard, type WorkCardProps } from "@/components/user/WorkCard";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

const WORKS: WorkCardProps[] = [
  {
    href: ROUTES.works,
    image: "/images/main/work-1.webp",
    brand: "BENZ",
    title: "BENZ E-CLASS 전면유리 교환",
    date: "2026-12-10",
  },
  {
    href: ROUTES.works,
    image: "/images/main/work-2.webp",
    brand: "BENZ",
    title: "BENZ GLE 전면유리 교환",
    date: "2026-12-08",
  },
  {
    href: ROUTES.works,
    image: "/images/main/work-3.webp",
    brand: "AUDI",
    title: "AUDI Q8 전면유리 교환",
    date: "2026-12-03",
  },
];

export function WorksSection() {
  return (
    <MotionScope className="flex flex-col gap-10 bg-gray-50 px-gutter py-section lg:gap-16">
      <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionTitle
          eyebrow="WORKS"
          title={["현장에서 증명하는", "영진의 작업 사례"]}
          order={1}
          description="공식 서비스센터와 같은 기준으로 시공한 최근 작업을 소개합니다."
        />
        <Reveal order={2}>
          <Button variant="outline-dark" size="s" href={ROUTES.works}>
            작업 사례 더보기
          </Button>
        </Reveal>
      </div>
      <Reveal preset="group" order={3} as="ul" className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {WORKS.map((work) => (
          <RevealItem as="li" key={work.title}>
            <WorkCard {...work} />
          </RevealItem>
        ))}
      </Reveal>
    </MotionScope>
  );
}
