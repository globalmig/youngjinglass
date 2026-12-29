/**
 * 섹션 제목 묶음 — Figma 'title-group' (Eyebrow · Heading/2 · Body/M)
 *   <SectionTitle eyebrow="ABOUT US" title={["공식 서비스센터와 함께", "성장해 온 35년의 신뢰"]} description="…" />
 * title·description을 배열로 주면 줄마다 끊습니다. description의 줄바꿈은 lg 이상에서만 적용됩니다.
 *
 * order를 주면 Figma 주석 'preset: group, order: N'을 적용합니다.
 * eyebrow → 제목 → 설명 → children 순서로 0.1s 간격 순차 등장합니다(부모 섹션은 MotionScope여야 합니다).
 */
import { Fragment, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal, RevealItem, type MotionTagName } from "@/lib/motion";

type Lines = string | readonly string[];

const renderLines = (lines: Lines, breakClass?: string) =>
  typeof lines === "string"
    ? lines
    : lines.map((line, i) => (
        <Fragment key={i}>
          {/* 줄을 끊지 않는 화면에서 앞뒤 문장이 붙지 않게 띄어 씁니다. */}
          {i > 0 && " "}
          {i > 0 && <br className={breakClass} />}
          {line}
        </Fragment>
      ));

interface SectionTitleProps {
  eyebrow?: string;
  title: Lines;
  description?: Lines;
  /** 제목 태그 (기본 h2). h1은 헤더 로고 전용이라 받지 않습니다. */
  as?: "h2" | "h3";
  /** 애니메이션 순서. 주면 preset: group으로 순차 등장합니다. */
  order?: number;
  className?: string;
  children?: ReactNode;
}

/** 애니메이션 없이 태그만 렌더링하는 RevealItem 대체 */
function Plain({ as = "div", className, children }: { as?: MotionTagName; className?: string; children?: ReactNode }) {
  const Tag = as as ElementType;
  return <Tag className={className}>{children}</Tag>;
}

export function SectionTitle({
  eyebrow,
  title,
  description,
  as = "h2",
  order,
  className,
  children,
}: SectionTitleProps) {
  const animated = order !== undefined;
  const Item = animated ? RevealItem : Plain;
  const wrapClass = cn("flex flex-col items-start gap-3 lg:gap-4", className);

  const content = (
    <>
      {eyebrow && (
        <Item as="p" className="text-eyebrow text-brand-primary">
          {eyebrow}
        </Item>
      )}
      <Item as={as} className="text-heading-2 text-gray-900">
        {renderLines(title)}
      </Item>
      {description && (
        <Item as="p" className="text-body-m text-gray-600">
          {renderLines(description, "hidden lg:block")}
        </Item>
      )}
      {children && (animated ? <RevealItem>{children}</RevealItem> : children)}
    </>
  );

  return animated ? (
    <Reveal preset="group" order={order} className={wrapClass}>
      {content}
    </Reveal>
  ) : (
    <div className={wrapClass}>{content}</div>
  );
}
