/**
 * 통계 숫자 — Figma 'stat' (윗선 + 숫자·단위 / 이름). 메인 About, 영진의 차별점에서 함께 씁니다.
 * <dl> 안에서 <div className={STAT_CLASS}><StatContent … /></div> 형태로 사용합니다(RevealItem도 가능).
 * 수치(400평·90%)는 클라이언트 확인이 필요한 값입니다. 여기만 고치면 두 페이지에 모두 반영됩니다.
 */
import { SlotNumber } from "@/lib/motion";

export const STATS = [
  { value: "35", unit: "+", label: "35년의 업력" },
  { value: "400", unit: "평", label: "전용 물류창고" },
  { value: "90", unit: "%", label: "수입차 유리 상시 재고" },
  { value: "9", unit: "개", label: "공식 서비스센터 파트너 브랜드" },
];

export const STAT_CLASS = "flex flex-col-reverse justify-end gap-2 border-t border-gray-300 pt-5 lg:pt-6";

export function StatContent({ value, unit, label }: (typeof STATS)[number]) {
  return (
    <>
      <dt className="text-body-s text-gray-600">{label}</dt>
      <dd className="flex items-baseline gap-1 font-bold">
        <SlotNumber value={value} order={1} className="text-heading-1 text-gray-900" />
        <span className="text-2xl leading-[1.3] tracking-[-0.01em] text-brand-primary lg:text-[2rem]">{unit}</span>
      </dd>
    </>
  );
}
