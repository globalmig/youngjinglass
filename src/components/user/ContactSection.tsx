/**
 * 공통 Contact — Figma 'Contact' 컴포넌트. 메인과 하위 페이지의 푸터 위에 둡니다.
 * (브랜드 배경: 제목 + 문의 버튼 3개 / 운영 시간·주소·전화)
 * 애니메이션(Figma 주석): 컴포넌트 preset: single(내용 전체가 한 번에 등장, 배경은 고정)
 */
import { Button } from "@/components/common/Button";
import { Icon, type IconName } from "@/components/common/Icon";
import { KakaoIcon } from "@/components/common/KakaoIcon";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal } from "@/lib/motion";
import { getCompany } from "@/lib/site";

/** 모바일·태블릿에서는 아이콘만 있는 원형 버튼(48px). 글자는 스크린리더용으로 남깁니다. */
const ICON_BUTTON = "w-12 px-0! lg:w-auto lg:px-6!";
const ICON_BUTTON_LABEL = "sr-only lg:not-sr-only";

export async function ContactSection() {
  const { hours, roadAddress, tel, telHref, kakao } = await getCompany();
  const info: { icon: IconName; label: string; value: string[] | string }[] = [
    { icon: "schedule", label: "운영 시간", value: hours },
    { icon: "location_on", label: "주소", value: roadAddress },
    { icon: "call", label: "전화", value: tel },
  ];

  return (
    <MotionScope className="bg-brand-primary px-gutter py-16 text-white lg:py-24">
      <Reveal className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between lg:gap-0">
        <div className="flex flex-col items-start gap-3 lg:w-grid-5 lg:gap-4">
          <p className="text-body-s text-white/75">견적·예약 · 출장 교환</p>
          <h2 className="text-heading-2">유리 교환 문의하기</h2>
          <div className="flex flex-wrap gap-3 pt-3 lg:gap-4 lg:pt-5">
            <Button variant="white" icon="north_east" href={ROUTES.support.inquiry} className="text-gray-900!">
              홈페이지 간편문의
            </Button>
            {kakao && (
              <Button variant="outline-light" icon={null} leadingIcon={<KakaoIcon />} href={kakao} className={ICON_BUTTON}>
                <span className={ICON_BUTTON_LABEL}>카카오채널</span>
              </Button>
            )}
            <Button variant="outline-light" icon={null} leadingIcon="call" href={telHref} className={ICON_BUTTON}>
              <span className={ICON_BUTTON_LABEL}>전화 문의</span>
            </Button>
          </div>
        </div>

        <dl className="flex flex-col gap-4 border-t border-white pt-10 lg:w-grid-6 lg:border-t-0 lg:border-l lg:py-0 lg:pl-16">
          {info.map((row) => (
            <div
              key={row.label}
              className={`flex gap-3 ${typeof row.value === "string" ? "items-center" : "items-start"}`}
            >
              <dt className="flex w-[108px] shrink-0 items-center gap-3 text-label-m">
                <Icon name={row.icon} className="size-6" />
                {row.label}
              </dt>
              <dd className="text-body-m">
                {typeof row.value === "string"
                  ? row.value
                  : row.value.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </MotionScope>
  );
}
