/**
 * 영진의 차별점 Strengths — Figma 'Strengths' (사진 + 설명 4묶음, lg에서 좌우 번갈아 배치. 12칼럼 중 사진 6 · 간격 1 · 글 5)
 * 애니메이션(Figma 주석): 묶음마다 trigger: self, preset: single
 */
import Image from "next/image";
import { Icon } from "@/components/common/Icon";
import { Reveal } from "@/lib/motion";

const STRENGTHS = [
  {
    image: "/images/services/why-partnership.webp",
    alt: "차량 실내에서 전면유리를 작업하는 기술자",
    eyebrow: "PARTNERSHIP",
    title: ["공식 서비스센터가", "믿고 맡기는 기술"],
    body: "다수의 글로벌 브랜드 공식 서비스센터의 유리 작업을 전담합니다. 제조사 기준에 맞춘 시공으로 출고 전 차량까지 맡고 있습니다.",
    points: [
      "공식 서비스센터 유리 교환 · 탈부착 · 워런티 · 리콜 작업",
      "1996년부터 수입 신차 PDI(출고 전 검수) 작업",
      "미8군(USFK) 일반 · 특수 차량 유리 교환 협력",
    ],
  },
  {
    image: "/images/services/why-infrastructure-truck.webp",
    alt: "유리 상자를 가득 실은 납품 트럭",
    eyebrow: "INFRASTRUCTURE",
    title: ["기다리지 않는", "상시 재고와 공급망"],
    body: "400평 규모 물류창고에 국내에 들어오는 수입차 유리의 90% 이상을 항상 보유합니다. 문의 즉시 재고를 확인해 예약을 잡아 드리고, 전국 협력업체와 서비스센터에 유리를 공급합니다.",
    points: [
      "400평 규모 전용 물류창고 운영",
      "수입차 유리 상당 부분 보유",
      "수입자동차 유리 총판, 전국 서비스센터 납품",
    ],
  },
  {
    image: "/images/services/why-warranty-sealing.webp",
    alt: "앞유리 가장자리에 접착제를 고르게 바르는 작업",
    eyebrow: "WARRANTY",
    title: ["작업 이후까지", "책임지는 보증"],
    body: "업계 최초로 생산물 배상책임보험에 가입해, 교환 후 생길 수 있는 탈거 · 누수 피해를 보상합니다. 파트너사와 고객님 모두 시공 이후의 관리 걱정 없이 안심하고 차량을 운행하실 수 있도록 완벽한 보상 체계를 갖추었습니다.",
    points: [
      "업계 최초 손실 배상보험 가입 (현대해상)",
      "교환 후 탈거 · 누수 발생 시 손실 보상",
      "시공부터 사후 A/S까지 직접 관리",
    ],
  },
  {
    image: "/images/services/why-precision.webp",
    alt: "차량 실내에서 전용 탈착기와 전동 공구로 앞유리를 분리하는 작업",
    eyebrow: "PRECISION",
    title: ["차량 데미지를", "최소화하는 정밀 시공"],
    body: "미국에서 직수입한 전문 장비로 유리를 탈착합니다. 영진안전유리의 작업자 모두가 상황에 맞는 장비를 사용해 고객님 차량의 데미지를 최소화합니다.",
    points: [
      "미국 직수입 전문 장비 사용",
      "이퀄라이저 · 지티툴스 탈착기, 울트라 위즈 블레이드",
      "작업 상황에 맞춘 장비 선택",
    ],
  },
];

export function StrengthsSection() {
  return (
    <section aria-label="영진의 강점" className="flex flex-col gap-20 px-gutter pb-section lg:gap-30">
      {STRENGTHS.map((item, i) => (
        <Reveal
          as="article"
          trigger="self"
          key={item.eyebrow}
          className="flex flex-col gap-8 md:gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-0 lg:even:flex-row-reverse"
        >
          <div className="relative aspect-3/2 overflow-hidden rounded-2xl bg-gray-200 lg:w-grid-6">
            <Image
              src={item.image}
              alt={item.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col gap-6 lg:w-grid-5 lg:gap-8">
            <div className="flex flex-col gap-3 lg:gap-4">
              <p className="flex gap-2 text-eyebrow text-brand-primary">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>{item.eyebrow}</span>
              </p>
              <h3 className="text-heading-3 text-gray-900">
                {item.title[0]}
                <br />
                {item.title[1]}
              </h3>
              <p className="text-body-m text-gray-600">{item.body}</p>
            </div>
            <ul className="flex flex-col gap-3 border-t border-gray-200 pt-6">
              {item.points.map((point) => (
                <li key={point} className="flex gap-3 text-label-m text-gray-900 md:text-label-l">
                  <Icon name="check_circle" className="size-6 text-brand-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      ))}
    </section>
  );
}
