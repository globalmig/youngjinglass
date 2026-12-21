import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { SmoothScroll } from "@/components/common/SmoothScroll";
import "./globals.css";

// 기본 폰트: Noto Sans KR (가변 폰트, CSS 변수로 Tailwind --font-sans에 연결)
const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  title: {
    default: "영진안전유리",
    template: "%s | 영진안전유리",
  },
  description: "수입자동차 유리 교환 전문, 영진안전유리",
};

// Lenis 스무스 스크롤은 사용자·관리자 페이지 모두에 적용 (특정 영역 제외: data-lenis-prevent)
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={notoSansKr.variable}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
