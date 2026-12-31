"use client";

/**
 * 메인 Hero 동영상 버전 — Figma 'Hero (Video)' (영상 단독, 문구·버튼 없음)
 * - 지금은 메인에 연결하지 않았습니다. 관리자에서 사진/동영상을 고르는 기능을 만들 때 연결합니다.
 * - 모든 화면에서 16:9 비율을 유지해 전체가 보입니다. 헤더는 영상 위에 겹치지 않습니다(Header.tsx).
 * - 무음·반복 자동 재생. '동작 줄이기'를 켠 사용자에게는 첫 장면만 보여 줍니다.
 * - 재생/정지 버튼은 평소에 숨겨 두고, 키보드(Tab)로 이동했을 때만 나타납니다.
 * - 영상은 R2(바인딩 MEDIA)에 있습니다. 1년간 캐시되므로 교체할 때는 새 파일명으로 올리고 아래 주소를 바꿉니다.
 *   ?v=2: Content-Length가 없던 이전 응답이 기기에 캐시되어 있어도 새로 받게 합니다.
 */
import { useEffect, useRef, useState } from "react";

const VIDEO_SRC = "/media/site/hero-video-20261230.mp4?v=2";
/** 영상이 시작하는 로고 장면 */
const POSTER_SRC = "/images/main/hero-video-poster.png";
/** 영상 맨 앞 0.1초에 다른 장면(썸네일)이 들어 있어, 로고 장면부터 시작하고 반복합니다(초). */
const START_TIME = 0.2;

export function HeroVideoSection() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // 서버가 그린 HTML에는 muted가 빠질 수 있어, 자동 재생이 막히지 않도록 직접 무음으로 바꾼 뒤 재생합니다.
    video.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 아이폰 저전력 모드 등으로 자동 재생이 막히면 로고 장면을 보여 주다가, 화면을 처음 터치할 때 재생합니다.
    const playOnTouch = () => void video.play().catch(() => {});
    video.play().catch(() => document.addEventListener("touchend", playOnTouch, { once: true }));
    return () => document.removeEventListener("touchend", playOnTouch);
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  // loop 속성은 0초로 돌아가 썸네일 장면이 번쩍이므로, 직접 START_TIME으로 되돌립니다.
  const restart = () => {
    const video = ref.current;
    if (!video) return;
    video.currentTime = START_TIME;
    video.play().catch(() => {});
  };

  return (
    <section aria-label="메인 비주얼" className="relative aspect-video w-full overflow-hidden bg-white">
      <video
        ref={ref}
        muted
        playsInline
        preload="auto"
        src={`${VIDEO_SRC}#t=${START_TIME}`}
        poster={POSTER_SRC}
        aria-label="영진안전유리 소개 영상: 수입차 유리 교환과 출장 시공"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={restart}
        className="size-full object-cover"
      />
      <button
        type="button"
        onClick={toggle}
        className="sr-only rounded-lg bg-gray-950 px-4 py-3 text-label-m text-white focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-4 focus-visible:left-4"
      >
        {playing ? "영상 정지" : "영상 재생"}
      </button>
    </section>
  );
}
