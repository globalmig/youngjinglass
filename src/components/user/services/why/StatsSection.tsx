/**
 * 영진의 차별점 Stats — Figma 'Stats' (통계 4개)
 * 애니메이션(Figma 주석): group order 1, 숫자 effect: slot-number
 */
import { STATS, STAT_CLASS, StatContent } from "@/components/user/Stat";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

export function StatsSection() {
  return (
    <MotionScope aria-label="숫자로 보는 영진안전유리" className="px-gutter pb-section">
      <Reveal preset="group" order={1} as="dl" className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
        {STATS.map((stat) => (
          <RevealItem key={stat.label} className={STAT_CLASS}>
            <StatContent {...stat} />
          </RevealItem>
        ))}
      </Reveal>
    </MotionScope>
  );
}
