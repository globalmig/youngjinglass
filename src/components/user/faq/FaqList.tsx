"use client";

/**
 * FAQ 분류 탭 + 아코디언 — Figma desktop-faq 'content', 'Accordion Item'
 * 한 번에 하나만 열립니다. 처음 들어오거나 분류를 바꾸면 첫 질문이 열려 있습니다.
 * 답변은 접혀 있어도 HTML에 들어 있어 검색 엔진이 읽을 수 있습니다.
 */
import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { FAQ_CATEGORIES } from "@/constants/faq";
import { cn } from "@/lib/cn";
import type { Faq } from "@/lib/faqs";

const ALL = "전체";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [category, setCategory] = useState(ALL);
  const [openId, setOpenId] = useState<number | undefined>(faqs[0]?.id);

  const filterBy = (name: string) => (name === ALL ? faqs : faqs.filter((faq) => faq.category === name));
  const tabs = [ALL, ...FAQ_CATEGORIES]
    .map((name) => ({ name, items: filterBy(name) }))
    .filter(({ name, items }) => name === ALL || items.length > 0);

  return (
    <div>
      <div role="group" aria-label="질문 분류" className="flex">
        {tabs.map(({ name, items }) => {
          const active = name === category;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (active) return;
                setCategory(name);
                setOpenId(items[0]?.id);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-1 px-3 py-5 text-label-l transition-colors duration-300 hover:text-gray-900 focus-visible:-outline-offset-2 md:px-5",
                active ? "font-bold text-gray-900" : "text-gray-600",
              )}
            >
              {name}
              <span className="text-caption">
                {items.length}
                <span className="sr-only">건</span>
              </span>
            </button>
          );
        })}
      </div>

      <ul className="border-t border-gray-900">
        {filterBy(category).map(({ id, category: label, question, answer }) => {
          const open = id === openId;
          return (
            <li key={id} className="border-b border-gray-200">
              <h3>
                <button
                  type="button"
                  id={`faq-${id}`}
                  aria-expanded={open}
                  aria-controls={`faq-${id}-answer`}
                  onClick={() => setOpenId(open ? undefined : id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-4 pt-6 text-left transition-[padding] duration-300 focus-visible:-outline-offset-2 motion-reduce:transition-none lg:pt-8",
                    open ? "pb-3" : "pb-6 lg:pb-8",
                  )}
                >
                  <span className="w-10 shrink-0 text-label-m text-brand-primary">{label}</span>
                  <span className="min-w-0 flex-1 text-label-l font-bold text-gray-900 md:text-title-1">{question}</span>
                  <Icon
                    name="expand_more"
                    className={cn("text-gray-900 transition-transform duration-300", open && "rotate-180")}
                  />
                </button>
              </h3>
              {/* 높이를 0fr ↔ 1fr로 바꿔 부드럽게 여닫습니다. 접힌 답변은 invisible로 초점과 낭독에서 뺍니다. */}
              <div
                id={`faq-${id}-answer`}
                role="region"
                aria-labelledby={`faq-${id}`}
                className={cn(
                  "grid transition-[grid-template-rows,visibility] duration-300 motion-reduce:transition-none",
                  open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <p className="pb-6 pl-14 text-body-s whitespace-pre-line text-gray-600 lg:pb-8">{answer}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {faqs.length === 0 && <p className="py-20 text-center text-body-m text-gray-600">등록된 질문이 없습니다.</p>}
    </div>
  );
}
