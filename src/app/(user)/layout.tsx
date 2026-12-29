import { FloatingContact } from "@/components/user/FloatingContact";
import { Footer } from "@/components/user/Footer";
import { Header } from "@/components/user/Header";
import { getCompany } from "@/lib/site";

/** 관리자에서 바꾼 회사 정보·사진·게시물이 바로 보이도록, 사용자 페이지는 모두 요청할 때마다 그립니다. */
export const dynamic = "force-dynamic";

// 사용자 페이지 공통 레이아웃: 본문 바로가기 → 헤더 → 페이지(<main id="main">) → 푸터 → 플로팅 문의 버튼
export default async function UserLayout({ children }: LayoutProps<"/">) {
  const { mainTel, telHref, sns } = await getCompany();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-60 rounded-lg bg-gray-950 px-4 py-3 text-label-m text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        본문 바로가기
      </a>
      <Header tel={mainTel} telHref={telHref} />
      {children}
      <Footer />
      <FloatingContact mainTel={mainTel} telHref={telHref} sns={sns} />
    </>
  );
}
