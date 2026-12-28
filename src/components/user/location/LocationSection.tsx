/**
 * 오시는 길 Location — Figma 'Location' (제목 / 구글맵 iframe / 주소·지도 앱 버튼)
 * 애니메이션(Figma 주석): 섹션 group order 1(제목 → 지도·주소 묶음 순차)
 */
import { Button } from "@/components/common/Button";
import { SectionTitle } from "@/components/user/SectionTitle";
import { SITE_NAME } from "@/constants/site";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";
import { getCompany } from "@/lib/site";

export async function LocationSection() {
  const { map, roadAddress, jibunAddress } = await getCompany();
  return (
    <MotionScope className="px-gutter py-section">
      <Reveal preset="group" order={1} className="flex flex-col gap-10 lg:gap-16">
        <RevealItem>
          <SectionTitle
            eyebrow="LOCATION"
            title="오시는 길"
            description="서울 광진구 자양동 영진빌딩에서 고객님을 맞이합니다."
          />
        </RevealItem>

        <RevealItem className="flex flex-col gap-6">
          <iframe
            src={map.embed}
            title={`${SITE_NAME} 위치 지도`}
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="block h-[320px] w-full rounded-2xl bg-gray-200 md:h-[440px] lg:h-[600px]"
          />
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
            <address className="flex flex-col gap-1 not-italic">
              <p className="text-title-1 text-gray-900">{roadAddress}</p>
              {jibunAddress && (
                <p className="text-body-s text-gray-600">
                  <span className="mr-2">지번</span>
                  {jibunAddress}
                </p>
              )}
            </address>
            <div className="flex flex-wrap gap-3 lg:shrink-0 lg:gap-4">
              <Button variant="outline-dark" size="s" icon="north_east" href={map.kakao}>
                카카오맵에서 보기
              </Button>
              <Button variant="outline-dark" size="s" icon="north_east" href={map.naver}>
                네이버 지도에서 보기
              </Button>
            </div>
          </div>
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
