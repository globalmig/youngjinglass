/**
 * 출장 서비스 Service Area — Figma 'Service Area' (왼쪽 5칼럼 안내·유의 사항 / 오른쪽 6칼럼 수도권 지도)
 * 지도 그림과 점선은 webp 한 장이고, 지역 이름은 그 위에 글자로 올립니다.
 * 이름표 크기는 화면 폭이 아니라 지도 폭(@container)에 맞춰 3단계로 바뀝니다. 좁은 지도에서 서로 겹치지 않게 하기 위해서입니다.
 * 애니메이션(Figma 주석): 섹션 group(안내 → 지도 순차)
 */
import Image from "next/image";
import { Icon } from "@/components/common/Icon";
import { SectionTitle } from "@/components/user/SectionTitle";
import { cn } from "@/lib/cn";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

/** x·y: 이름표 중심 좌표 (Figma 지도 720 × 560 기준). 인천은 작은 지도에서 서울 이름표와 겹쳐 왼쪽으로 옮깁니다. */
const MAP = { width: 720, height: 560 };
const AREAS: { name: string; x: number; y: number; center?: boolean; className?: string }[] = [
  { name: "서울 · 영진안전유리", x: 370, y: 290, center: true },
  { name: "인천", x: 214, y: 314, className: "@max-2xl:-translate-x-3/4" },
  { name: "경기 북부", x: 362.5, y: 96 },
  { name: "경기 동부", x: 586.5, y: 239 },
  { name: "경기 남부", x: 438.5, y: 498 },
  { name: "경기 서남부", x: 245.5, y: 431 },
];

export function ServiceAreaSection() {
  return (
    <MotionScope className="px-gutter pb-section">
      <Reveal preset="group" className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between lg:gap-0">
        <RevealItem className="flex flex-col gap-10 lg:w-grid-5 lg:gap-[clamp(5rem,6.25vw,7.5rem)]">
          <div className="flex flex-col gap-6 lg:gap-10">
            <SectionTitle eyebrow="SERVICE AREA" title={["계신 곳으로", "직접 찾아갑니다"]} />
            <p className="text-body-m text-gray-600">
              서울을 중심으로 인천 · 경기까지, 수도권이라면 어디든 출장 교환이 가능합니다. 정확한 방문 일정은 재고 확인 후
              안내해 드립니다.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="flex items-center gap-2 text-label-l text-gray-900">
              <Icon name="error" className="size-5 text-brand-primary" />
              출장 작업 시 유의 사항
            </h3>
            <p className="text-body-m text-gray-600">
              유리를 교환할 수 있는 충분한 공간이 필요합니다.
              <br />
              너무 좁지 않은 지하주차장과 같은 곳이라면 작업이 가능합니다.
            </p>
          </div>
        </RevealItem>

        <RevealItem className="@container relative aspect-[720/560] overflow-hidden rounded-2xl bg-brand-primary-50 lg:w-grid-6">
          <Image
            src="/images/services/mobile-area-map.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <ul aria-label="출장 가능 지역">
            {AREAS.map((area) => (
              <li
                key={area.name}
                style={{ left: `${(area.x / MAP.width) * 100}%`, top: `${(area.y / MAP.height) * 100}%` }}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full whitespace-nowrap",
                  "text-[0.75rem] leading-normal font-medium @md:text-label-s @2xl:text-label-m",
                  area.center
                    ? "z-10 bg-brand-primary px-2.5 py-1.5 text-white @md:px-2.5 @md:py-1.5 @2xl:px-5 @2xl:py-3"
                    : "bg-white px-2 py-1 text-gray-900 shadow-[0_4px_12px_rgb(0_0_0/0.08)] @md:px-3 @md:py-1.5 @2xl:px-4 @2xl:py-2",
                  area.className,
                )}
              >
                {!area.center && (
                  <Icon name="location_on" className="hidden size-3.5 text-brand-primary @md:block @2xl:size-4" />
                )}
                {area.name}
              </li>
            ))}
          </ul>
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
