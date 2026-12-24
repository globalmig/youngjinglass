/**
 * 하위 페이지 소개 — Figma 서비스 페이지들의 'Intro' (가운데 정렬 Eyebrow·제목·설명)
 *   <PageIntro eyebrow="…" title={["…", "…"]} description="…" />
 * description을 배열로 주면 md 이상에서 줄마다 끊습니다.
 * 애니메이션(Figma 주석): 섹션 group(제목 묶음 → 설명 순차)
 */
import { Fragment } from "react";
import { SectionTitle } from "@/components/user/SectionTitle";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";

interface PageIntroProps {
  eyebrow: string;
  title: string | readonly string[];
  description: string | readonly string[];
}

export function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  const text =
    typeof description === "string"
      ? description
      : description.map((line, i) => (
          <Fragment key={line}>
            {i > 0 && <br className="hidden md:block" />} {line}
          </Fragment>
        ));

  return (
    <MotionScope className="px-gutter py-section text-center">
      <Reveal preset="group" className="flex flex-col items-center gap-6 lg:gap-10">
        <RevealItem>
          <SectionTitle eyebrow={eyebrow} title={title} className="items-center!" />
        </RevealItem>
        <RevealItem as="p" className="max-w-240 text-body-l text-gray-600">
          {text}
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
