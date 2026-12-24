/**
 * 메인 How It Works — Figma 'How It Works' (왼쪽 제목·버튼은 위, TIP은 아래 정렬 / 오른쪽 STEP 카드 4개)
 * 애니메이션(Figma 주석): 섹션 group order 1(왼쪽 제목·TIP → STEP 목록 순차)
 * 아이콘은 흰 원·브랜드 색입니다(호버 효과 없음).
 */
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Icon, type IconName } from "@/components/common/Icon";
import { SectionTitle } from "@/components/user/SectionTitle";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

const STEPS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "payments",
    title: "보험 접수 · 일반 결제 결정",
    body: "보험 처리 또는 일반 결제 중 진행 방법을 정해 주세요.",
  },
  {
    icon: "chat",
    title: "견적 문의",
    body: "전화 또는 홈페이지로 차종 · 연식 · 교환 부위를 알려주세요.",
  },
  {
    icon: "event_available",
    title: "재고 확인 후 예약",
    body: "물류창고 재고를 확인하고 방문 또는 출장 일정을 잡습니다.",
  },
  {
    icon: "directions_car",
    title: "유리 교환",
    body: "7단계 표준 공정에 따라 정품 유리를 장착하고 마무리합니다.",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

export function ProcessSection() {
  return (
    <MotionScope className="flex flex-col gap-12 bg-white px-gutter py-section lg:flex-row lg:justify-between lg:gap-0">
      {/* contents: 레이아웃은 섹션(flex, 5·1·6칼럼)이 그대로 맡고, 이 요소는 자식 순차 재생만 관리합니다. */}
      <Reveal preset="group" order={1} className="contents">
        <RevealItem className="flex flex-col gap-12 lg:w-grid-5 lg:justify-between">
          <div className="flex flex-col items-start gap-8 lg:gap-10">
            <SectionTitle
              eyebrow="PROCESS"
              title={["문의부터 교환까지,", "4단계면 충분합니다"]}
              description={[
                "전화 한 통 또는 온라인 문의로 시작하세요.",
                "재고 확인 후 바로 방문 또는 출장 일정을 잡아 드립니다.",
              ]}
            />
            <Button variant="outline-dark" size="s" href={ROUTES.services.replacement}>
              교환 절차 자세히 보기
            </Button>
          </div>

          <div className="flex flex-col items-start gap-3">
            <span className="rounded-full bg-brand-primary-50 px-3 py-1 text-eyebrow text-brand-primary">TIP</span>
            <p className="text-label-l text-gray-900">차대번호를 알려주시면 재고 확인이 더 빠릅니다.</p>
            <Link
              href={ROUTES.support.faq}
              className="inline-flex items-center gap-2 text-label-m text-brand-primary hover:underline"
            >
              차대번호 확인 방법
              <Icon name="arrow_forward" className="size-4.5" />
            </Link>
          </div>
        </RevealItem>

        <RevealItem as="ol" className="flex flex-col gap-4 lg:w-grid-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex items-center gap-5 rounded-2xl bg-gray-50 p-6 lg:gap-[clamp(1.5rem,1.67vw,2rem)] lg:p-[clamp(2rem,2.08vw,2.5rem)]">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-brand-primary lg:size-16">
                <Icon name={step.icon} className="size-7" />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <p className="text-eyebrow text-brand-primary">STEP {pad(i + 1)}</p>
                <h3 className="text-heading-4 text-gray-900">{step.title}</h3>
                <p className="text-body-s text-gray-600">{step.body}</p>
              </div>
              <span
                aria-hidden
                className="hidden text-[3.5rem] leading-none font-bold tracking-[-0.02em] text-gray-200 md:block"
              >
                {pad(i + 1)}
              </span>
            </li>
          ))}
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
