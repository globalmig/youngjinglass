"use client";

/**
 * 사진 슬라이더 — 무한 루프 + 자동재생, 가운데 사진만 크게 표시
 *   <PhotoSlider label="작업 사진" photos={[{ src, alt }]} order={2} />
 *
 * - 복제 슬라이드 없이 '가상 인덱스(active ± SIDE_SLOTS)'를 렌더링하고, 가운데에서 떨어진 칸 수로 위치를 계산합니다.
 * - 크기는 scale이 아니라 실제 width·height를 CSS transition으로 바꿉니다. 가운데와 옆 사진의 비율이 달라서,
 *   scale(Motion layout)로 바꾸면 움직이는 동안 사진이 늘어나 보입니다.
 * - 자동재생은 화면 밖·마우스 오버·포커스·'동작 줄이기' 설정에서 멈춥니다.
 * - 좌우 스와이프, 옆 사진 클릭(키보드는 이전·다음 버튼)으로 이동합니다.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion, type PanInfo } from "motion/react";
import { MediaImage } from "@/components/common/MediaImage";
import { cn } from "@/lib/cn";
import { MOTION_STAGGER, Reveal, RevealItem, getOrderDelay } from "@/lib/motion";

export interface SliderPhoto {
  src: string;
  alt: string;
}

/** 자동재생 간격(ms) */
const AUTOPLAY_DELAY = 4000;
/** 가운데 기준 좌우로 렌더링할 사진 수. 넓은 화면에서도 화면 밖에서 추가·제거되도록 넉넉히 둡니다. */
const SIDE_SLOTS = 4;
/** 스와이프로 인정할 최소 이동 거리(px) */
const SWIPE_THRESHOLD = 50;

/** 사진 크기. Figma(1920px): 가운데 760 × 420, 옆 400 × 300, 간격 24. 데스크탑에서는 grid-unit(120px)에 맞춰 함께 줄어듭니다. */
const SIZE_VARS = cn(
  "[--active-w:80vw] [--active-h:60vw] [--side-w:54vw] [--side-h:40.5vw] [--gap:16px]",
  "md:[--active-w:600px] md:[--active-h:332px] md:[--side-w:320px] md:[--side-h:240px] md:[--gap:24px]",
  "lg:[--active-w:calc(var(--grid-unit)*19/3)] lg:[--active-h:calc(var(--grid-unit)*3.5)]",
  "lg:[--side-w:calc(var(--grid-unit)*10/3)] lg:[--side-h:calc(var(--grid-unit)*2.5)]",
);

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** 가운데에서 offset칸 떨어진 사진의 위치와 크기 */
function slotStyle(offset: number): CSSProperties {
  const size = offset === 0 ? "active" : "side";
  const x =
    offset === 0
      ? "0px"
      : `${Math.sign(offset)} * ((var(--active-w) + var(--side-w)) / 2 + var(--gap) + ${Math.abs(offset) - 1} * (var(--side-w) + var(--gap)))`;
  return {
    width: `var(--${size}-w)`,
    height: `var(--${size}-h)`,
    transform: `translate(calc(-50% + ${x}), -50%)`,
  };
}

interface PhotoSliderProps {
  label: string;
  photos: SliderPhoto[];
  /** 등장 애니메이션 order (섹션 기준) */
  order?: number;
}

export function PhotoSlider({ label, photos, order = 1 }: PhotoSliderProps) {
  const [active, setActive] = useState(0); // 가상 인덱스(무한히 증가·감소)
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pannedRef = useRef(false);
  const inView = useInView(rootRef);
  const reduceMotion = useReducedMotion();
  const count = photos.length;

  const paused = hovered || focused || !inView || !!reduceMotion || count < 2;

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setActive((a) => a + 1), AUTOPLAY_DELAY);
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  if (count === 0) return null;

  const handlePanEnd = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.x <= -SWIPE_THRESHOLD) setActive((a) => a + 1);
    else if (info.offset.x >= SWIPE_THRESHOLD) setActive((a) => a - 1);
  };
  // 스와이프로 끝난 포인터 동작은 옆 사진 클릭으로 처리하지 않습니다.
  const move = (step: number) => {
    if (!pannedRef.current) setActive((a) => a + step);
    pannedRef.current = false;
  };

  const slots = Array.from({ length: SIDE_SLOTS * 2 + 1 }, (_, i) => active - SIDE_SLOTS + i);

  return (
    <motion.div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      onPointerDownCapture={() => (pannedRef.current = false)}
      onPanStart={() => (pannedRef.current = true)}
      onPanEnd={handlePanEnd}
      className={cn("relative h-(--active-h) touch-pan-y select-none", SIZE_VARS)}
    >
      <Reveal as="ul" preset="group" order={order} className="size-full">
        {slots.map((slot) => {
          const offset = slot - active;
          const photo = photos[mod(slot, count)];
          return (
            <li
              key={slot}
              aria-hidden={offset !== 0 || undefined}
              style={slotStyle(offset)}
              className="absolute top-1/2 left-1/2 transition-[width,height,transform] duration-800 ease-motion motion-reduce:transition-none"
            >
              {/* 순차 재생은 '보이는 사진' 기준: 왼쪽(-2)부터 0.1s 간격. 화면 밖은 양 끝 사진과 함께 재생합니다. */}
              <RevealItem
                delay={getOrderDelay(order) + Math.min(Math.max(offset + 2, 0), 4) * MOTION_STAGGER}
                className="relative size-full overflow-hidden rounded-2xl bg-gray-200"
              >
                <MediaImage
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  draggable={false}
                  sizes="(min-width: 1024px) 760px, (min-width: 768px) 600px, 80vw"
                  className="object-cover object-top"
                />
              </RevealItem>
            </li>
          );
        })}
      </Reveal>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="이전 사진"
            onClick={() => move(-1)}
            className="absolute inset-y-0 left-0 w-[calc((100%-var(--active-w))/2)] cursor-pointer focus-visible:-outline-offset-4"
          />
          <button
            type="button"
            aria-label="다음 사진"
            onClick={() => move(1)}
            className="absolute inset-y-0 right-0 w-[calc((100%-var(--active-w))/2)] cursor-pointer focus-visible:-outline-offset-4"
          />
        </>
      )}
    </motion.div>
  );
}
