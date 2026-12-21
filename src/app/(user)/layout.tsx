import { Footer } from "@/components/user/Footer";
import { Header } from "@/components/user/Header";

// 사용자 페이지 공통 레이아웃: 본문 바로가기 → 헤더 → 페이지(<main id="main">) → 푸터
export default function UserLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-60 rounded-lg bg-gray-950 px-4 py-3 text-label-m text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        본문 바로가기
      </a>
      <Header />
      {children}
      <Footer />
    </>
  );
}
