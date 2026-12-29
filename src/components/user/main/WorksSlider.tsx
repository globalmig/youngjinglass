"use client";

/**
 * 메인 작업 사례 카드 — 모바일 1.4개 · 태블릿 2.3개가 보이는 스와이프, 데스크탑은 3열 고정
 * - lg 미만에서는 카드가 화면 오른쪽 끝까지 이어집니다. 왼쪽 여백부터 화면 끝까지가 1.4개(2.3개)입니다.
 * - 폭과 간격은 Swiper 옵션(slidesPerView 숫자, spaceBetween) 대신 CSS로 정해, 스크립트가 실행되기 전에도 같은 모양입니다.
 *   카드 폭 = (보이는 폭 - 간격 × (개수 - 1)) ÷ 개수
 */
import { useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { WorkCard, type WorkCardProps } from "@/components/user/WorkCard";

/** Swiper CSS가 레이어 밖에 있어 !로 덮습니다. */
const SLIDE_CLASS =
  "w-[calc((100%-0.4*1rem)/1.4)]! not-last:mr-4 md:w-[calc((100%-1.3*1.5rem)/2.3)]! md:not-last:mr-6 lg:w-[calc((100%-2*1.5rem)/3)]!";

export function WorksSlider({ works }: { works: WorkCardProps[] }) {
  const [swiper, setSwiper] = useState<SwiperType | null>(null);

  return (
    <div className="-mr-(--gutter-min) lg:mr-0">
      <Swiper
        wrapperTag="ul"
        slidesPerView="auto"
        slidesOffsetAfter={20} // 마지막 카드 오른쪽 여백 = --gutter-min
        breakpoints={{
          768: { slidesOffsetAfter: 40 },
          1024: { slidesOffsetAfter: 0, allowTouchMove: false },
        }}
        onSwiper={setSwiper}
      >
        {works.map((work, i) => (
          <SwiperSlide
            key={work.href}
            tag="li"
            className={SLIDE_CLASS}
            // Tab으로 화면 밖 카드에 들어가면 그 카드를 보여 줍니다. (브라우저가 옮긴 스크롤은 되돌립니다)
            onFocus={(event) => {
              if (!swiper || !event.target.matches(":focus-visible")) return;
              swiper.el.scrollLeft = 0;
              swiper.slideTo(i);
            }}
          >
            <WorkCard {...work} sizes="(min-width: 1024px) 464px, (min-width: 768px) 42vw, 70vw" />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
