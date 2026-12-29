"use client";

/**
 * 메인 Hero — Figma 'Hero' (배경 사진 슬라이드 + 고정 문구 + 진행 막대·이전/다음)
 * - 배경만 Swiper(fade)로 바뀌고 문구는 고정입니다. 5초마다 자동 넘김, 마우스를 올리면 멈춥니다.
 * - 높이: 모바일·태블릿 80vh, 데스크탑은 화면 전체
 * - 진행 막대: 현재 순서/전체 비율(Figma 1/3 = 67px / 200px).
 * - 배경 사진(1~5장)과 문구: 관리자 '메인 화면 관리'에서 바꿉니다. 사진이 1장이면 진행 막대와 이전/다음을 숨깁니다.
 * - 애니메이션(Figma 주석): 배경 preset: parallax / 문구 group order 1 / 진행 막대·이전·다음 group order 2
 */
import { useState } from "react";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-fade";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { MediaImage } from "@/components/common/MediaImage";
import { ROUTES } from "@/constants/routes";
import type { HeroCopy } from "@/constants/site";
import { MotionScope, Parallax, Reveal, RevealItem } from "@/lib/motion";

const pad = (n: number) => String(n).padStart(2, "0");

export function HeroSection({ slides, copy }: { slides: string[]; copy: HeroCopy }) {
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [index, setIndex] = useState(0);

  return (
    <MotionScope aria-label="메인 비주얼" className="relative isolate flex h-[80vh] min-h-[520px] flex-col bg-gray-900 lg:h-svh lg:min-h-[800px]">
      <Parallax className="-z-20">
        <Swiper
          modules={[Autoplay, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={800}
          loop={slides.length > 1}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          allowTouchMove={false}
          onSwiper={setSwiper}
          onSlideChange={(s) => setIndex(s.realIndex)}
          className="size-full"
        >
          {slides.map((src, i) => (
            <SwiperSlide key={src}>
              <MediaImage src={src} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" />
            </SwiperSlide>
          ))}
        </Swiper>
      </Parallax>
      {/* 글자 가독성용 그라데이션 (Figma: gray/900 84% → 30%) */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-gray-950/95 via-gray-950/42  to-gray-950/72" />

      <div className="flex flex-1 flex-col justify-end px-gutter pt-header pb-16 lg:pb-30">
        <Reveal preset="group" order={1} className="flex flex-col items-start gap-5 text-white lg:gap-8">
          <RevealItem as="p" className="text-eyebrow text-white/70">
            {copy.eyebrow}
          </RevealItem>
          <RevealItem as="h2" className="text-display-1 whitespace-pre-line">
            {copy.title}
          </RevealItem>
          <RevealItem as="p" className="text-body-l text-white/80 md:whitespace-pre-line">
            {copy.description}
          </RevealItem>
          {/* <RevealItem className="flex flex-wrap gap-3 pt-2 lg:pt-4">
            <Button href={ROUTES.support.inquiry}>견적·예약 문의</Button>
            <Button variant="outline-light" href={ROUTES.support.inquiry}>
              기업 제휴 문의
            </Button>
          </RevealItem> */}
        </Reveal>
      </div>

      {/* 아래 여백: 오른쪽 아래 플로팅 문의 버튼이 이전/다음 버튼을 가리지 않게 올립니다. 1920px에서는 Figma 값(72px)입니다. */}
      {slides.length > 1 && (
        <Reveal preset="group" order={2} className="flex items-center justify-between px-gutter pb-10 lg:pb-[clamp(4.5rem,18.5rem-11.67vw,7.5rem)]">
          <RevealItem className="flex items-center gap-5 text-base leading-[1.4] font-bold tracking-[-0.005em] text-white">
            <span aria-live="polite">
              <span className="sr-only">현재 슬라이드 </span>
              {pad(index + 1)}
            </span>
            <span aria-hidden className="relative h-0.5 w-30 overflow-hidden bg-white lg:w-50">
              <span className="absolute inset-y-0 left-0 bg-brand-primary transition-[width] duration-700 ease-in-out" style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
            </span>
            <span>
              <span className="sr-only">전체 </span>
              {pad(slides.length)}
            </span>
          </RevealItem>
          <RevealItem className="flex gap-3 lg:gap-5">
            <button
              type="button"
              onClick={() => swiper?.slidePrev()}
              aria-label="이전 슬라이드"
              className="flex size-11 items-center justify-center rounded-full text-white inset-ring inset-ring-white transition-colors hover:bg-white hover:text-gray-900 lg:size-13"
            >
              <Icon name="arrow_back" className="size-5.5" />
            </button>
            <button
              type="button"
              onClick={() => swiper?.slideNext()}
              aria-label="다음 슬라이드"
              className="flex size-11 items-center justify-center rounded-full text-white inset-ring inset-ring-white transition-colors hover:bg-white hover:text-gray-900 lg:size-13"
            >
              <Icon name="arrow_forward" className="size-5.5" />
            </button>
          </RevealItem>
        </Reveal>
      )}
    </MotionScope>
  );
}
