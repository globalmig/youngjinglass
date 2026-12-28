/** 관리자 페이지 메뉴와 권한 */
import type { IconName } from "@/components/common/Icon";

/** 계정마다 켜고 끄는 메뉴 권한. '설정 · 계정'은 최고 관리자 전용이라 여기 없습니다. 이름은 사이드바 메뉴와 같습니다. */
export const ADMIN_PERMISSIONS = [
  { value: "inquiries", label: "문의 · 예약 관리" },
  { value: "posts", label: "게시물 관리" },
  { value: "main", label: "메인 화면 관리" },
  { value: "company", label: "회사 정보" },
] as const;

export const ADMIN_ROLES = [
  { value: "super", label: "최고 관리자" },
  { value: "staff", label: "일반 관리자" },
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number]["value"];
/** super: 최고 관리자만 */
export type AdminAccess = AdminPermission | "super";

export const ADMIN_ROUTES = {
  login: "/admin/login",
  dashboard: "/admin",
  inquiries: "/admin/inquiries",
  posts: "/admin/posts/works", // 게시물 관리의 첫 번째 탭
  notices: "/admin/posts/notices",
  faq: "/admin/posts/faq",
  main: "/admin/main",
  company: "/admin/company", // 회사 정보의 첫 번째 탭
  facility: "/admin/company/facility",
  settings: "/admin/settings",
} as const;

export interface AdminMenuItem {
  label: string;
  href: string;
  /** 이 주소와 그 아래 페이지에서 현재 메뉴로 표시합니다. */
  section: string;
  icon: IconName;
  access: AdminAccess;
}

/** 대시보드에는 문의 내용이 나오므로 '문의 · 예약' 권한이 필요합니다. */
export const ADMIN_MENU: AdminMenuItem[] = [
  { label: "대시보드", href: ADMIN_ROUTES.dashboard, section: ADMIN_ROUTES.dashboard, icon: "dashboard", access: "inquiries" },
  { label: "문의 · 예약 관리", href: ADMIN_ROUTES.inquiries, section: ADMIN_ROUTES.inquiries, icon: "mail", access: "inquiries" },
  { label: "게시물 관리", href: ADMIN_ROUTES.posts, section: "/admin/posts", icon: "article", access: "posts" },
  { label: "메인 화면 관리", href: ADMIN_ROUTES.main, section: ADMIN_ROUTES.main, icon: "web", access: "main" },
  { label: "회사 정보", href: ADMIN_ROUTES.company, section: ADMIN_ROUTES.company, icon: "business", access: "company" },
  { label: "설정 · 계정", href: ADMIN_ROUTES.settings, section: ADMIN_ROUTES.settings, icon: "settings", access: "super" },
];

/** 관리자 화면의 제목 표시줄. 예) 대시보드 · 관리자 | 영진안전유리 */
export const adminTitle = (title: string) => `${title} · 관리자`;
