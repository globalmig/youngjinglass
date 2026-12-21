import type { Metadata } from "next";

// 관리자 페이지는 검색 엔진에 노출하지 않음
export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <>{children}</>;
}
