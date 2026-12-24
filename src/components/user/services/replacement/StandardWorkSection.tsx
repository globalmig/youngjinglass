/**
 * 수입차 유리 교환 Standard Work — Figma 'Standard Work' (7단계 공정 사진 + 문의 배너)
 * 모바일 1열 · md 2열 · lg 3열. 문의 배너는 마지막 줄의 남은 칸을 채웁니다.
 * 애니메이션(Figma 주석): 제목 줄 single / 카드는 줄마다 trigger: self, preset: group
 */
import Image from "next/image";
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealRowItem, RevealRows } from "@/lib/motion";

const STEPS = [
  "카울커버 · 와이퍼 제거",
  "기존 유리 탈거",
  "파손 유리 잔해 청소",
  "차량용 실리콘 작업",
  "정품 유리 장착",
  "룸미러 · 각종 센서 장착",
  "카울커버 · 와이퍼 재결합",
];

export function StandardWorkSection() {
  return (
    <MotionScope className="flex flex-col gap-10 px-gutter py-section lg:gap-16">
      <Reveal className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SectionTitle eyebrow="STANDARD WORK" title="7단계 표준 공정" />
        <p className="text-body-l text-gray-600">모든 차량을 같은 순서와 기준으로 작업합니다.</p>
      </Reveal>

      <RevealRows className="grid gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10">
        {/* contents: 목록과 문의 배너를 같은 그리드에 놓습니다. */}
        <ol className="contents">
          {STEPS.map((title, i) => (
            <RevealRowItem as="li" key={title} className="flex flex-col gap-4 lg:gap-5">
              <div className="relative aspect-[464/280] overflow-hidden rounded-2xl bg-gray-200">
                <Image
                  src={`/images/services/replacement-step-${i + 1}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 464px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col gap-1 lg:gap-2">
                <p className="text-eyebrow text-brand-primary">STEP {String(i + 1).padStart(2, "0")}</p>
                <h3 className="text-title-1 text-gray-900">{title}</h3>
              </div>
            </RevealRowItem>
          ))}
        </ol>

        <RevealRowItem className="flex flex-col items-start justify-between gap-8 rounded-2xl bg-brand-primary p-6 text-white md:p-8 lg:col-span-2 lg:p-10">
          <div className="flex flex-col gap-3">
            <h3 className="text-heading-3">차량 유리 교환이 필요하신가요?</h3>
            <p className="text-body-m">차종과 연식을 알려 주시면 재고와 견적을 바로 확인해 드립니다.</p>
          </div>
          <Button variant="white" size="s" href={ROUTES.support.inquiry}>
            견적 · 예약 문의
          </Button>
        </RevealRowItem>
      </RevealRows>
    </MotionScope>
  );
}
