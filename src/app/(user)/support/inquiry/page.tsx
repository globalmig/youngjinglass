import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { Button } from "@/components/common/Button";
import { KakaoIcon } from "@/components/common/KakaoIcon";
import { ContactInfoList } from "@/components/user/ContactInfoList";
import { InquiryForm } from "@/components/user/inquiry/InquiryForm";
import { SupportTitle } from "@/components/user/SupportTitle";
import { toInquiryType } from "@/lib/inquiry";
import { getCompany } from "@/lib/site";

export const metadata: Metadata = {
  title: "견적·예약 문의",
  description: "수입차 유리 교환 견적과 예약을 온라인으로 문의하세요. 확인 후 담당자가 직접 연락드립니다.",
};

// 견적·예약 문의 (Figma 페이지별 디자인 > desktop-inquiry 239:1257)
// ?type=general 로 들어오면 '일반 문의'가 선택됩니다(기본값: 견적 문의).
export default async function InquiryPage({ searchParams }: PageProps<"/support/inquiry">) {
  const { type } = await searchParams;
  const { env } = await getCloudflareContext({ async: true });
  const { mainTel, telHref, hours, kakao } = await getCompany();

  return (
    <main id="main">
      <SupportTitle title="견적·예약 문의" />

      <div className="flex flex-col gap-12 border-t border-gray-200 px-gutter pt-10 pb-16 lg:flex-row lg:justify-between lg:gap-0 lg:pt-16">
        <section className="flex flex-col gap-8 lg:w-grid-3 lg:gap-24">
          <div className="flex flex-col gap-3 lg:gap-4">
            <h3 className="text-heading-3 text-gray-900">
              문의를 남기시면
              <br />
              담당자가 연락드립니다
            </h3>
            <p className="text-body-m text-gray-600">
              남겨 주신 내용을 확인한 뒤, 담당자가 운영 시간 안에 직접 연락드립니다.
            </p>
          </div>
          <div className="flex flex-col gap-8">
            <ContactInfoList />
            {kakao && (
              <Button
                variant="outline-dark"
                icon={null}
                leadingIcon={<KakaoIcon />}
                href={kakao}
                className="w-full md:w-fit lg:w-full"
              >
                카카오채널로 문의하기
              </Button>
            )}
          </div>
        </section>
        <div className="lg:w-grid-8">
          <InquiryForm
            defaultType={toInquiryType(type)}
            turnstileSiteKey={env.TURNSTILE_SITE_KEY}
            company={{ mainTel, telHref, hours }}
          />
        </div>
      </div>
    </main>
  );
}
