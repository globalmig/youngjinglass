/**
 * 수입차 유리 교환 Process — Figma 'Process' (제목 / 4단계 카드 / 차대번호 TIP)
 * 애니메이션(Figma 주석): 섹션 group order 1(제목 → 카드 목록 → TIP 순차)
 * 보험 접수를 첫 단계로 둘지는 클라이언트 확인이 필요합니다. 바꿀 때 메인 ProcessSection도 함께 고칩니다.
 */
import { Icon, type IconName } from "@/components/common/Icon";
import { SectionTitle } from "@/components/user/SectionTitle";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

const STEPS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "payments",
    title: "보험 접수 · 일반 결제 결정",
    body: "보험 처리로 진행할지, 일반 결제로 진행할지 먼저 정해 주세요.",
  },
  {
    icon: "chat",
    title: "견적 문의",
    body: "차대 번호/차종 및 연식을 알려 주시면 재고와 견적을 확인해 드립니다.",
  },
  { icon: "event_available", title: "재고 확인 후 예약", body: "재고를 확인한 뒤 작업 일정을 예약합니다." },
  { icon: "directions_car", title: "유리 교환", body: "7단계 표준 공정에 따라 정품 유리로 교환합니다." },
];

export function ProcessSection() {
  return (
    <MotionScope className="bg-gray-50 px-gutter py-section">
      <Reveal preset="group" order={1} className="flex flex-col gap-10 lg:gap-16">
        <RevealItem>
          <SectionTitle eyebrow="PROCESS" title={["문의부터 교환까지", "4단계로 진행합니다"]} />
        </RevealItem>

        <RevealItem as="ol" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-5 rounded-2xl bg-white p-6 lg:gap-6 lg:p-[clamp(1.25rem,1.67vw,2rem)]">
              <span className="flex size-14 items-center justify-center rounded-full bg-brand-primary-50 text-brand-primary">
                <Icon name={step.icon} />
              </span>
              <div className="flex flex-col gap-2">
                <p className="text-eyebrow text-brand-primary">STEP {String(i + 1).padStart(2, "0")}</p>
                <h3 className="text-title-1 text-gray-900">{step.title}</h3>
                <p className="text-body-m text-gray-600">{step.body}</p>
              </div>
            </li>
          ))}
        </RevealItem>

        <RevealItem className="flex flex-col items-start gap-3 rounded-2xl bg-white p-6 md:flex-row md:items-center md:gap-4 lg:px-8">
          <span className="rounded-full bg-brand-primary-50 px-3 py-1 text-label-s text-brand-primary">TIP</span>
          <p className="text-label-m text-gray-900 lg:text-label-l">
            차대번호는 자동차 등록증 오른쪽 위 또는 차체에 붙어 있습니다. (차량마다 위치가 다를 수 있습니다)
          </p>
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
