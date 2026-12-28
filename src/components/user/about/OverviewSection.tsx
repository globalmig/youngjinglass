/**
 * 회사소개 Overview — Figma 'Overview' + 'image (parallax)' (제목 / 오른쪽 6칼럼 인사말 / 전체 폭 사옥 사진)
 * 애니메이션(Figma 주석): 제목 → 인사말 group / 사진 preset: parallax
 */
import Image from "next/image";
import { SectionTitle } from "@/components/user/SectionTitle";
import { MotionScope, Parallax, Reveal, RevealItem } from "@/lib/motion";
import { getCompany } from "@/lib/site";

const MESSAGE = [
  "영진안전유리는 1990년 영진무역으로 출발해 30년 넘게 수입자동차 유리 한 분야만을 걸어왔습니다. 수많은 시행착오와 연구로 쌓은 기술은 공식 서비스센터와 PDI 센터가 믿고 맡기는 기준이 되었습니다.",
  "400평 규모의 물류창고에 국내 수입차 유리의 90% 이상을 상시 보유해 필요한 유리를 빠르게 공급하고, 숙련된 기술진이 교환 시공부터 사후 관리까지 책임집니다.",
  "업계 최초로 손실 배상보험에 가입해 작업 후에도 고객과 거래처가 안심할 수 있도록 하고 있습니다. 앞으로도 수입자동차 유리 외길을 걸어온 자부심으로 실망시키지 않는 파트너가 되겠습니다.",
];

export async function OverviewSection() {
  const { ceo } = await getCompany();
  return (
    <section>
      <MotionScope as="div" className="px-gutter py-section">
        <Reveal preset="group" className="flex flex-col gap-10 lg:gap-0">
          <RevealItem>
            <SectionTitle eyebrow="OVERVIEW" title={["1990년부터 이어온 장인정신으로", "수입차 유리의 표준을 제시합니다"]} />
          </RevealItem>
          <RevealItem className="flex flex-col gap-6 text-body-l text-gray-600 md:ml-auto md:w-grid-4 lg:w-grid-6 lg:gap-8">
            {MESSAGE.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="flex items-center gap-6">
              <span className="text-caption text-gray-400">㈜영진안전유리 대표이사</span>
              <span className="text-title-1 text-gray-900">{ceo.split("").join(" ")}</span>
            </p>
          </RevealItem>
        </Reveal>
      </MotionScope>

      <div className="relative aspect-4/3 md:aspect-video lg:aspect-[1920/860]">
        <Parallax placement="inline">
          <Image
            src="/images/about/building.webp"
            alt="영진안전유리 사옥 전경"
            fill
            sizes="(min-width: 1024px) 115vw, 200vw" // 패럴랙스 여유만큼 영역보다 크게 그려집니다.
            className="object-cover"
          />
        </Parallax>
      </div>
    </section>
  );
}
