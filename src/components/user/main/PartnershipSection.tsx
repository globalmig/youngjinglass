/**
 * 메인 Partnership — Figma 'Partnership' (제목 + 카드 3개 / 브랜드명 마키)
 * 애니메이션(Figma 주석): 제목 묶음 group order 1 / 버튼 single order 2 / 카드 group order 3 / 브랜드명 marquee
 * 마키: 같은 목록을 두 번 넣고 -50% 이동을 반복합니다(styles/motion.css). 두 번째 목록은 스크린리더에서 숨깁니다.
 */
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

const BRANDS = ["BENZ", "BMW", "AUDI", "VOLKSWAGEN", "VOLVO", "FORD", "JEEP", "NISSAN", "GM"];
const SCOPES = ["유리 교환", "탈부착", "워런티(Warranty)", "리콜(Recall)"];
const SUB_CARDS = [
  {
    title: "신차 PDI 센터 운영",
    body: "수입 신차가 고객에게 인도되기 전, 유리 상태를 점검하고 필요한 작업을 수행합니다.",
  },
  {
    title: "미8군(USFK) 전담 협력",
    body: "엄격한 기준을 요구하는 미8군 차량의 유리 작업을 전담 협력하고 있습니다.",
  },
];

function BrandList({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0">
      {BRANDS.map((brand) => (
        <li key={brand} className="pr-12 text-label-brand text-gray-900 opacity-75 lg:pr-24">
          {brand}
        </li>
      ))}
    </ul>
  );
}

export function PartnershipSection() {
  return (
    <MotionScope className="flex flex-col gap-12 bg-gray-50 py-section lg:gap-16">
      <div className="flex flex-col gap-10 px-gutter lg:gap-16">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle
            eyebrow="PARTNERSHIP"
            title={["브랜드가 먼저 인정하고", "찾아오는 파트너"]}
            order={1}
            description="글로벌 브랜드 공식 서비스센터의 유리 교환 · 탈부착 · 워런티 · 리콜 작업을 전담합니다."
          />
          <Reveal order={2}>
            <Button variant="outline-dark" size="s" href={ROUTES.services.why}>
              파트너십 자세히 보기
            </Button>
          </Reveal>
        </div>

        <Reveal preset="group" order={3} className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <RevealItem as="article" className="flex flex-col gap-8 rounded-2xl bg-white p-8 lg:gap-10 lg:p-14">
            <div className="flex flex-col gap-4 lg:gap-5">
              <h3 className="text-heading-3 text-gray-900">공식 서비스센터 전담 파트너십</h3>
              <p className="text-body-m text-gray-600">
                BENZ · BMW · AUDI · VW · VOLVO · FORD · JEEP · NISSAN · GM
                <br />
                글로벌 브랜드 공식 서비스센터의 유리 작업을 전담하며, 제조사의 엄격한 기술 규격을 충족하는 시공을 이어오고 있습니다.
              </p>
            </div>
            <ul aria-label="작업 범위" className="flex flex-wrap gap-2">
              {SCOPES.map((scope) => (
                <li key={scope} className="rounded-full border border-gray-300 px-4 py-2 text-label-s text-gray-900/90">
                  {scope}
                </li>
              ))}
            </ul>
          </RevealItem>

          <RevealItem className="flex flex-col gap-4 lg:gap-6">
            {SUB_CARDS.map((card) => (
              <article key={card.title} className="flex flex-1 flex-col justify-between gap-4 rounded-2xl bg-white p-8 lg:p-10">
                <h3 className="text-title-1 text-gray-900">{card.title}</h3>
                <p className="text-body-s text-gray-600">{card.body}</p>
              </article>
            ))}
          </RevealItem>
        </Reveal>
      </div>

      {/* <div className="overflow-hidden border-t border-gray-200 py-8 pl-6 lg:py-12 lg:pl-12">
        <div className="marquee-track animate-marquee opacity-20 [--marquee-duration:40s]">
          <BrandList />
          <BrandList hidden />
        </div>
      </div> */}
    </MotionScope>
  );
}
