/**
 * 약관·정책 페이지 본문 (이용약관 · 개인정보취급방침 · 이메일주소 무단수집 거부). 문구는 constants/legal.ts에 있습니다.
 *   <LegalPage document={TERMS} />
 */
import { Breadcrumb } from "@/components/user/Breadcrumb";
import type { LegalDocument } from "@/constants/legal";
import { cn } from "@/lib/cn";

/** '1.' 또는 '-'로 시작하는 줄은 들여 씁니다. */
const isItem = (line: string) => /^(\d+\.|-)/.test(line);

export function LegalPage({ document: { title, sections } }: { document: LegalDocument }) {
  // 장이 있는 문서는 장 h3 · 조 h4, 없는 문서는 항목 제목이 h3입니다.
  const ItemHeading = sections.some(({ chapter }) => chapter) ? "h4" : "h3";

  return (
    <main id="main" className="px-gutter pt-16 pb-20 md:pt-24 lg:pt-38 lg:pb-40">
      <div className="flex max-w-240 flex-col gap-10 lg:gap-16">
        <div className="flex flex-col items-start gap-3 lg:gap-4">
          <Breadcrumb items={[{ label: title, current: true }]} />
          <h2 className="text-heading-2 text-gray-900">{title}</h2>
        </div>

        <div className="flex flex-col gap-8 border-t border-gray-200 pt-10 lg:gap-10 lg:pt-12">
          {sections.map((section, index) => (
            <section key={index} className={cn("flex flex-col gap-2 text-body-s break-words text-gray-600", section.chapter && "pt-4")}>
              {section.title &&
                (section.chapter ? (
                  <h3 className="text-title-1 text-gray-900">{section.title}</h3>
                ) : (
                  <ItemHeading className="pb-1 text-label-l text-gray-900">{section.title}</ItemHeading>
                ))}
              {section.body.map((line, i) => (
                <p key={i} className={isItem(line) ? "pl-4" : undefined}>
                  {line}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
