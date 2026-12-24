"use client";

/**
 * RevealRows: 줄마다 'trigger: self + preset: group'을 적용하는 카드 목록
 *   <RevealRows className="grid md:grid-cols-2 lg:grid-cols-3">
 *     <RevealRowItem>카드</RevealRowItem> …
 *   </RevealRows>
 *
 * 화면 폭에 따라 한 줄의 칸 수가 달라져도, 실제로 같은 줄에 놓인 카드끼리 왼쪽부터 0.1s 간격으로 등장합니다.
 * 같은 줄의 카드는 위쪽 위치가 같아 동시에 트리거됩니다(그리드의 기본 정렬인 stretch를 유지하세요).
 */
import { useRef, type ReactNode } from "react";
import { useInView, useReducedMotion, type Variants } from "motion/react";
import { MOTION_ONCE, MOTION_STAGGER, MOTION_TRIGGER_MARGIN } from "./config";
import { PRESET_EFFECTS, buildVariants } from "./effects";
import { MOTION_TAGS, type MotionTagName } from "./tags";

const ROWS_ATTR = "data-reveal-rows";
const ITEM_ATTR = "data-reveal-row-item";

/** 같은 줄에서 자기보다 왼쪽에 있는 카드 수. offset 값은 이동 애니메이션(transform)의 영향을 받지 않습니다. */
function getColumnIndex(element: HTMLElement | null): number {
  const rows = element?.closest(`[${ROWS_ATTR}]`);
  if (!element || !rows) return 0;
  return Array.from(rows.querySelectorAll<HTMLElement>(`[${ITEM_ATTR}]`)).filter(
    (item) => item.offsetTop === element.offsetTop && item.offsetLeft < element.offsetLeft,
  ).length;
}

interface RevealRowsProps {
  className?: string;
  children?: ReactNode;
}

export function RevealRows({ className, children }: RevealRowsProps) {
  return (
    <div className={className} {...{ [ROWS_ATTR]: "" }}>
      {children}
    </div>
  );
}

interface RevealRowItemProps extends RevealRowsProps {
  /** 렌더링할 태그 (기본 div) */
  as?: MotionTagName;
}

export function RevealRowItem({ as = "div", className, children }: RevealRowItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: MOTION_TRIGGER_MARGIN, once: MOTION_ONCE });
  const reduceMotion = useReducedMotion();
  const Tag = MOTION_TAGS[as];

  // visible은 재생 시점에 계산합니다. 창 크기가 바뀌어도 그때의 칸 위치를 따릅니다.
  const variants: Variants = {
    hidden: buildVariants(PRESET_EFFECTS.group).hidden,
    visible: () => {
      const { visible } = buildVariants(PRESET_EFFECTS.group, getColumnIndex(ref.current) * MOTION_STAGGER);
      return visible as Exclude<typeof visible, (...args: never[]) => unknown>;
    },
  };

  return (
    <Tag
      ref={ref}
      className={className}
      variants={variants}
      initial={reduceMotion ? false : "hidden"}
      animate={reduceMotion || inView ? "visible" : "hidden"}
      {...{ [ITEM_ATTR]: "" }}
    >
      {children}
    </Tag>
  );
}
