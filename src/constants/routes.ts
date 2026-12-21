/**
 * 사용자 페이지 주소 (Figma 사이트맵 30:264 기준)
 * 페이지를 만들 때 여기 주소를 그대로 폴더 구조로 씁니다. 예) /services/replacement → app/(user)/services/replacement/page.tsx
 */
export const ROUTES = {
  home: "/",
  about: "/about", // 1-1 회사소개
  services: {
    why: "/services/why-youngjin", // 2-1 영진의 차별점
    replacement: "/services/replacement", // 2-2 수입차 유리 교환
    mobile: "/services/mobile", // 2-3 출장 서비스
  },
  works: "/works", // 3 작업 사례
  support: {
    inquiry: "/support/inquiry", // 4-1 견적·예약 문의
    faq: "/support/faq", // 4-2 FAQ
    notice: "/support/notice", // 4-3 공지사항
  },
  privacy: "/privacy",
  terms: "/terms",
  noEmailCollection: "/no-email-collection",
} as const;

/** 헤더·푸터 대메뉴 (각 메뉴의 첫 하위 페이지로 이동) */
export const MAIN_MENU = [
  { label: "회사소개", href: ROUTES.about },
  { label: "유리교환 서비스", href: ROUTES.services.why },
  { label: "작업 사례", href: ROUTES.works },
  { label: "고객지원", href: ROUTES.support.inquiry },
] as const;
