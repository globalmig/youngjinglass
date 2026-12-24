import type { Metadata } from "next";
import { ContactButtons } from "@/components/user/ContactButtons";
import { FaqList } from "@/components/user/faq/FaqList";
import { SupportTitle } from "@/components/user/SupportTitle";
import { getFaqs } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "자주 묻는 질문",
  description: "차대번호 확인 방법, 정품 유리, 교환 후 운행, 출장 교환 지역 등 수입차 유리 교환 전에 자주 묻는 질문과 답변입니다.",
};

// 질문은 관리자에서 바꾸므로 요청할 때마다 D1에서 읽습니다.
export const dynamic = "force-dynamic";

// 자주 묻는 질문 (Figma 페이지별 디자인 > desktop-faq 247:1443)
export default async function FaqPage() {
  const faqs = await getFaqs();

  return (
    <main id="main">
      <SupportTitle title="자주 묻는 질문" />

      <div className="flex flex-col gap-8 border-t border-gray-200 px-gutter pt-10 pb-16 lg:flex-row lg:justify-between lg:gap-0 lg:py-0">
        {/* 왼쪽 안내 (Figma 주석 height: 100vh): 헤더를 뺀 화면 높이. 1024px 미만에서는 문의 안내를 목록 아래로 보냅니다. */}
        <div className="contents lg:flex lg:h-[calc(100svh-var(--spacing-header))] lg:min-h-fit lg:w-grid-3 lg:flex-col lg:justify-between lg:gap-8 lg:py-16">
          <div className="flex flex-col gap-3 lg:gap-4">
            <h3 className="text-heading-3 text-gray-900">
              궁금한 점을
              <br />
              먼저 확인해 보세요
            </h3>
            <p className="text-body-m text-gray-600">
              찾으시는 답변이 없다면 문의를 남겨 주세요. 담당자가 확인 후 연락드립니다.
            </p>
          </div>
          <div className="order-last flex flex-col gap-6 pt-8 lg:pt-0">
            <div className="flex flex-col gap-2">
              <h3 className="text-title-2 text-gray-900">원하시는 답변이 없나요?</h3>
              <p className="text-body-m text-gray-600">문의를 남기시거나 전화 주시면 친절히 안내해 드립니다.</p>
            </div>
            <ContactButtons />
          </div>
        </div>
        <div className="lg:w-grid-8 lg:py-16">
          <FaqList faqs={faqs} />
        </div>
      </div>
    </main>
  );
}
