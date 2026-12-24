/** 회사 정보·연락처·SNS (푸터, Contact 섹션, 메타데이터에서 공통 사용) */
export const SITE_NAME = "영진안전유리";

export const COMPANY = {
  name: "(주)영진안전유리",
  nameEn: "YOUNGJIN AUTO SAFETY GLASS Co., Ltd.",
  ceo: "김영진",
  businessNumber: "106-81-84684",
  /** 푸터 표기 주소(지번) */
  address: "서울특별시 광진구 자양3동 584-11번지 영진빌딩",
  /** Contact 섹션 표기 주소(도로명) */
  roadAddress: "서울특별시 광진구 자양번영로 17 (자양동, 영진빌딩 2층)",
  /** 오시는 길 표기 주소(지번) */
  jibunAddress: "서울특별시 광진구 자양동 584-11 영진빌딩",
  /** 지도 검색용 주소(건물명·층 제외) */
  mapAddress: "서울특별시 광진구 자양번영로 17",
  tel: "02-795-6144",
  telDisplay: "02-795-6144~5",
  fax: "02-795-6146",
  email: "auto@youngjinglass.com",
  /** 운영 시간 — 임시 문구, 클라이언트 확인 필요 */
  hours: ["평일 09:00 – 18:00", "토요일 09:00 – 13:00", "일요일·공휴일 휴무"],
} as const;

/** tel: 링크용 번호 (하이픈 제거) */
export const TEL_HREF = `tel:${COMPANY.tel.replaceAll("-", "")}`;

/** 구글맵 iframe 주소 (API 키 불필요, z: 확대 단계). 회사명을 함께 검색해야 정보 창에 상호가 나옵니다. */
export const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(`${SITE_NAME} ${COMPANY.mapAddress}`)}&hl=ko&z=17&output=embed`;

/** 지도 앱·웹에서 회사 위치 열기 */
export const MAP_LINKS = {
  kakao: `https://map.kakao.com/link/search/${encodeURIComponent(COMPANY.mapAddress)}`,
  naver: `https://map.naver.com/p/search/${encodeURIComponent(COMPANY.mapAddress)}`,
} as const;

export const SNS = {
  kakao: { label: "카카오톡 채널", href: "https://pf.kakao.com/_qfRzX/chat", icon: "/icons/kakao-channel.svg", size: 20 },
  youtube: { label: "유튜브", href: "https://www.youtube.com/@youngjinglass", icon: "/icons/youtube.svg", size: 20 },
  instagram: { label: "인스타그램", href: "https://www.instagram.com/young.jin.auto.safety_glass/", icon: "/icons/instagram.svg", size: 20 },
  blog: { label: "네이버 블로그", href: "https://blog.naver.com/yjinglas", icon: "/icons/naver-blog.svg", size: 14 },
} as const;
