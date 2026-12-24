/**
 * 수입차 유리 교환 After Care — Figma 'After Care' (교환 후 주의사항 카드 6개)
 * 애니메이션(Figma 주석): 섹션 group order 1(제목 → 카드 목록 순차)
 */
import { Icon, type IconName } from "@/components/common/Icon";
import { SectionTitle } from "@/components/user/SectionTitle";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

const CARES: { icon: IconName; title: string; body: string }[] = [
  { icon: "warning", title: "방지턱은 천천히", body: "교환 직후에는 과속방지턱을 천천히 넘어 주세요." },
  { icon: "speed", title: "시속 80km 이하 서행", body: "교환 당일에는 시속 80km 이하로 운행해 주세요." },
  { icon: "local_car_wash", title: "고압 세차는 하루 뒤", body: "고압 기계 세차는 교환 다음 날부터 해 주세요." },
  { icon: "event", title: "고정 테이프는 1일 후 제거", body: "유리를 고정한 테이프는 하루 뒤에 떼어 주세요." },
  { icon: "wb_sunny", title: "선팅은 2주 후", body: "실리콘이 완전히 굳는 2주 뒤에 선팅을 시공해 주세요." },
  {
    icon: "window",
    title: "뒷유리 교환 후 창문은 닫고 운행",
    body: "창문을 열면 바람 저항으로 뒷유리가 떨어질 수 있습니다.",
  },
];

export function AfterCareSection() {
  return (
    <MotionScope className="bg-gray-50 px-gutter py-section">
      <Reveal preset="group" order={1} className="flex flex-col gap-10 lg:gap-16">
        <RevealItem>
          <SectionTitle eyebrow="AFTER CARE" title="교환 후 주의사항" />
        </RevealItem>
        <RevealItem as="ul" className="grid gap-4 md:grid-cols-2 lg:grid-cols-max-3 lg:gap-6 lg:[--column-min:20rem]">
          {CARES.map((care) => (
            <li key={care.title} className="flex gap-4 rounded-2xl bg-white p-6 lg:gap-5 lg:p-8">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-primary-50 text-brand-primary">
                <Icon name={care.icon} />
              </span>
              <div className="flex flex-1 flex-col gap-1 lg:gap-2">
                <h3 className="text-title-1 text-gray-900">{care.title}</h3>
                <p className="text-body-m text-gray-600">{care.body}</p>
              </div>
            </li>
          ))}
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
