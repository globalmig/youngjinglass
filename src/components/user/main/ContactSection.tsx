/**
 * 메인 Contact — Figma 'Contact' (브랜드 배경: 제목 + 문의 버튼 3개 / 운영 시간·주소·전화)
 * 애니메이션(Figma 주석): 문구 묶음 group order 1(그 안의 버튼 묶음은 group order 2) / 정보 목록 group order 3
 * 운영 시간은 임시 문구입니다(constants/site.ts, 클라이언트 확인 필요).
 */
import { Button } from "@/components/common/Button";
import { Icon, type IconName } from "@/components/common/Icon";
import { ROUTES } from "@/constants/routes";
import { COMPANY, SNS, TEL_HREF } from "@/constants/site";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

const INFO: {
  icon: IconName;
  label: string;
  value: readonly string[] | string;
}[] = [
  { icon: "schedule", label: "운영 시간", value: COMPANY.hours },
  { icon: "location_on", label: "주소", value: COMPANY.roadAddress },
  { icon: "call", label: "전화", value: COMPANY.telDisplay },
];

export function ContactSection() {
  return (
    <MotionScope className="grid gap-12 bg-brand-primary px-gutter py-16 text-white lg:grid-cols-2 lg:items-center lg:gap-0 lg:py-24">
      <Reveal preset="group" order={1} className="flex flex-col items-start gap-3 lg:gap-4">
        <RevealItem as="p" className="text-body-s text-white/75">
          견적·예약 · 출장 교환
        </RevealItem>
        <RevealItem as="h2" className="text-heading-2">
          유리 교환 문의하기
        </RevealItem>
        {/* 버튼 묶음은 별도 group(order 2)으로 자체 재생합니다. */}
        <Reveal preset="group" order={2} className="flex flex-wrap gap-3 pt-3 lg:gap-4 lg:pt-5">
          <RevealItem>
            <Button variant="white" icon="north_east" href={ROUTES.support.inquiry}>
              홈페이지 간편문의
            </Button>
          </RevealItem>
          <RevealItem>
            <Button
              variant="outline-light"
              icon={null}
              leadingIcon="chat_bubble"
              href={SNS.kakao.href}
            >
              카카오채널
            </Button>
          </RevealItem>
          <RevealItem>
            <Button variant="outline-light" icon={null} leadingIcon="call" href={TEL_HREF}>
              전화 문의
            </Button>
          </RevealItem>
        </Reveal>
      </Reveal>

      <Reveal
        preset="group"
        order={3}
        as="dl"
        className="flex flex-col gap-4 border-t border-white pt-10 lg:border-t-0 lg:border-l lg:py-0 lg:pl-16"
      >
        {INFO.map((row) => (
          <RevealItem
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
          </RevealItem>
        ))}
      </Reveal>
    </MotionScope>
  );
}
