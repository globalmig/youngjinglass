/**
 * 메인 About — Figma 'About' (제목 묶음 + 회사소개 버튼 / 통계 2×2)
 * 통계 수치(400평·90%)는 클라이언트 확인이 필요한 값입니다.
 * 애니메이션(Figma 주석): 제목 묶음 group order 1 / 통계 group order 2, 숫자 effect: slot-number
 */
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem, SlotNumber } from "@/lib/motion";

const STATS = [
  { value: "35", unit: "+", label: "년의 업력" },
  { value: "400", unit: "평", label: "전용 물류창고" },
  { value: "90", unit: "%", label: "수입차 유리 상시 재고" },
  { value: "9", unit: "개", label: "공식 서비스센터 파트너 브랜드" },
];

export function AboutSection() {
  return (
    <MotionScope className="flex flex-col gap-12 bg-white px-gutter py-section lg:flex-row lg:gap-30">
      <SectionTitle
        eyebrow="ABOUT US"
        title={["공식 서비스센터와 함께", "성장해 온 35년의 신뢰"]}
        order={1}
        description="1990년 영진무역으로 시작해 수입자동차 유리 한 분야에서 수만 건의 케이스와 연구로 기술을 쌓아 왔습니다."
        className="lg:flex-1"
      >
        <Button variant="outline-dark" size="s" href={ROUTES.about} className="mt-4 lg:mt-8">
          회사소개 바로가기
        </Button>
      </SectionTitle>

      <Reveal
        preset="group"
        order={2}
        as="dl"
        className="grid grid-cols-2 gap-x-5 gap-y-8 lg:flex-1 lg:gap-x-8 lg:gap-y-12"
      >
        {STATS.map((stat) => (
          <RevealItem key={stat.label} className="flex flex-col-reverse gap-2 border-t border-gray-300 pt-5 lg:pt-6">
            <dt className="text-body-s text-gray-600">{stat.label}</dt>
            <dd className="flex items-baseline gap-1 font-bold">
              <SlotNumber value={stat.value} order={2} className="text-heading-1 text-gray-900" />
              <span className="text-2xl leading-[1.3] tracking-[-0.01em] text-brand-primary lg:text-[2rem]">
                {stat.unit}
              </span>
            </dd>
          </RevealItem>
        ))}
      </Reveal>
    </MotionScope>
  );
}
