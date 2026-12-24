/** 운영 시간·주소·전화 목록 (밝은 배경) — Figma 'info-list'. 작업 사례 상세와 문의 페이지의 왼쪽 안내에서 씁니다. */
import { COMPANY, TEL_HREF } from "@/constants/site";

const INFO = [
  { label: "운영 시간", lines: COMPANY.hours },
  { label: "주소", lines: [COMPANY.roadAddress] },
  { label: "전화", lines: [COMPANY.telDisplay], href: TEL_HREF },
];

export function ContactInfoList() {
  return (
    <dl className="flex flex-col gap-4">
      {INFO.map(({ label, lines, href }) => (
        <div key={label} className="flex gap-3">
          <dt className="w-18 shrink-0 lg:w-[max(4rem,var(--grid-unit)*0.6)] text-label-m text-gray-900">{label}</dt>
          <dd className="text-body-s text-gray-800">
            {lines.map((line) => (
              <span key={line} className="block">
                {href ? <a href={href}>{line}</a> : line}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
