/**
 * 메인 About — Figma 'About' (제목 묶음 + 회사소개 버튼 / 통계 2×2)
 * 통계 수치는 components/user/Stat.tsx에서 관리합니다.
 * 애니메이션(Figma 주석): 섹션 group order 1(제목 묶음 → 통계 순차), 숫자 effect: slot-number
 */
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { STATS, STAT_CLASS, StatContent } from "@/components/user/Stat";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

export function AboutSection() {
  return (
    <MotionScope className="flex flex-col gap-12 bg-white px-gutter py-section lg:flex-row lg:justify-between lg:gap-0">
      {/* contents: 레이아웃은 섹션(flex, 5·1·6칼럼)이 그대로 맡고, 이 요소는 자식 순차 재생만 관리합니다. */}
      <Reveal preset="group" order={1} className="contents">
        <RevealItem className="lg:w-grid-5">
          <SectionTitle
            eyebrow="ABOUT US"
            title={["공식 서비스센터와 함께", "성장해 온 35년의 신뢰"]}
            description="1990년 영진무역으로 시작해 수입자동차 유리 한 분야에서 수만 건의 케이스와 연구로 기술을 쌓아 왔습니다."
          >
            <Button variant="outline-dark" size="s" href={ROUTES.about} className="mt-4 lg:mt-8">
              회사소개 바로가기
            </Button>
          </SectionTitle>
        </RevealItem>

        <RevealItem as="dl" className="grid grid-cols-2 gap-x-5 gap-y-8 lg:w-grid-6 lg:gap-x-8 lg:gap-y-12">
          {STATS.map((stat) => (
            <div key={stat.label} className={STAT_CLASS}>
              <StatContent {...stat} />
            </div>
          ))}
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
