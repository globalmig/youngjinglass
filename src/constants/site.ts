/** 회사 정보·배너·시설 사진의 기본값. 관리자에서 저장한 값이 있으면 그 값을 씁니다(lib/site.ts). */
export const SITE_NAME = "영진안전유리";
export const COMPANY_NAME_EN = "YOUNGJIN AUTO SAFETY GLASS Co., Ltd.";

/** 관리자 '회사 정보 > 기본 정보'에서 바꾸는 값. 선택 항목은 빈 글자일 수 있습니다. */
export interface CompanyInfo {
  /** 여러 회선은 '~5'처럼 적습니다. 전화 연결에는 앞 번호를 씁니다. */
  tel: string;
  fax: string;
  email: string;
  roadAddress: string;
  jibunAddress: string;
  name: string;
  ceo: string;
  businessNumber: string;
  weekday: string;
  saturday: string;
  holiday: string;
  kakao: string;
  youtube: string;
  instagram: string;
  blog: string;
}

export const DEFAULT_COMPANY: CompanyInfo = {
  tel: "02-795-6144~5",
  fax: "02-795-6146",
  email: "auto@youngjinglass.com",
  roadAddress: "서울특별시 광진구 자양번영로 17 (자양동, 영진빌딩 2층)",
  jibunAddress: "서울특별시 광진구 자양동 584-11 영진빌딩",
  name: "(주)영진안전유리",
  ceo: "김영진",
  businessNumber: "106-81-84684",
  // 운영 시간 — 임시 문구, 클라이언트 확인 필요
  weekday: "09:00 – 18:00",
  saturday: "09:00 – 13:00",
  holiday: "휴무",
  kakao: "https://pf.kakao.com/_qfRzX/chat",
  youtube: "https://www.youtube.com/@youngjinglass",
  instagram: "https://www.instagram.com/young.jin.auto.safety_glass/",
  blog: "https://blog.naver.com/yjinglas",
};

/**
 * SNS 이름·로고·브랜드 색 (푸터와 플로팅 버튼에 보이는 순서)
 * shortLabel은 플로팅 버튼의 로고 아래 글자, size는 푸터의 56px 버튼 안의 로고 크기입니다.
 */
export const SNS = [
  {
    key: "kakao",
    label: "카카오톡 채널",
    shortLabel: "카카오채널",
    icon: "/icons/kakao-channel.svg",
    size: 46,
    color: "bg-[#FFDD00]",
  },
  { key: "youtube", label: "유튜브", shortLabel: "유튜브", icon: "/icons/youtube.svg", size: 30, color: "bg-[#FF0000]" },
  {
    key: "instagram",
    label: "인스타그램",
    shortLabel: "인스타그램",
    icon: "/icons/instagram.svg",
    size: 34,
    color: "bg-[radial-gradient(circle_at_30%_107%,#FDF497_0%,#FDF497_5%,#FD5949_45%,#D6249F_60%,#285AEB_90%)]",
  },
  {
    key: "blog",
    label: "네이버 블로그",
    shortLabel: "블로그",
    icon: "/icons/naver-blog.svg",
    size: 20,
    color: "bg-[#03C75A]",
  },
] as const;

/** 메인 배너 문구. 제목과 설명은 줄바꿈(\n)을 그대로 보여 줍니다. */
export interface HeroCopy {
  eyebrow: string;
  title: string;
  description: string;
}

export const DEFAULT_HERO_COPY: HeroCopy = {
  eyebrow: "SINCE 1990 · IMPORTED AUTO GLASS",
  title: "35년의 기술로\n수입차 유리를 책임집니다",
  description:
    "수입자동차 공식 서비스센터가 믿고 맡기는\n유리 교환 전문 기업, 영진안전유리입니다.",
};

export interface SitePhoto {
  /** /media/…(관리자에서 올린 사진) 또는 /images/…(기본 사진) */
  src: string;
  /** 시설 사진의 이름. 배너·작업 현장 사진에는 없습니다. */
  name?: string;
}

/** 관리자가 바꾸는 사진 목록 */
export type PhotoKind = "hero" | "work" | "facility";

export const DEFAULT_PHOTOS: Record<PhotoKind, SitePhoto[]> = {
  hero: [
    { src: "/images/main/hero-1.webp" },
    { src: "/images/main/hero-2.webp" },
    { src: "/images/main/hero-3.webp" },
  ],
  work: [
    { src: "/images/main/hero-1.webp" },
    { src: "/images/main/hero-2.webp" },
    { src: "/images/main/hero-3.webp" },
    { src: "/images/main/work-glass.webp" },
    { src: "/images/main/work-adhesive.webp" },
  ],
  facility: [
    { src: "/images/about/facility-building.webp", name: "사옥 외경" },
    { src: "/images/about/facility-office.webp", name: "사무실" },
    { src: "/images/about/facility-lounge.webp", name: "고객 대기실" },
    { src: "/images/about/facility-seoul-warehouse.webp", name: "서울 본사 창고" },
    { src: "/images/about/facility-icheon-warehouse.webp", name: "이천 물류창고" },
    { src: "/images/about/facility-vehicles.webp", name: "작업 차량" },
  ],
};
