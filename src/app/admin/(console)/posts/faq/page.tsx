/** 게시물 관리 > FAQ — Figma admin-faq. 순서가 중요한 목록이라 페이지를 나누지 않습니다. */
import type { Metadata } from "next";
import { EmptyList } from "@/components/admin/EmptyList";
import { FaqAddButton, FaqBoard } from "@/components/admin/posts/FaqBoard";
import { PostsHeader } from "@/components/admin/posts/PostsHeader";
import { FilterForm, FilterSelect } from "@/components/common/FilterForm";
import { SearchField } from "@/components/common/SearchField";
import { ADMIN_ROUTES, adminTitle } from "@/constants/admin";
import { FAQ_CATEGORIES } from "@/constants/faq";
import { requireAdmin } from "@/lib/admin/session";
import { readParam } from "@/lib/db";
import { getFaqs } from "@/lib/faqs";

export const metadata: Metadata = { title: adminTitle("FAQ") };

/** 다른 목록의 검색과 같이 띄어쓰기·하이픈·대소문자를 구분하지 않습니다. */
const normalize = (text: string) => text.replace(/[\s-]/g, "").toLowerCase();

export default async function AdminFaqPage({ searchParams }: PageProps<"/admin/posts/faq">) {
  await requireAdmin("posts");
  const params = await searchParams;
  const requested = readParam(params, "category");
  const category = (FAQ_CATEGORIES as readonly string[]).includes(requested) ? requested : "";
  const q = readParam(params, "q").slice(0, 50);

  const all = (await getFaqs()).map((faq, i) => ({ ...faq, order: i + 1 }));
  const faqs = all.filter(
    (faq) => (!category || faq.category === category) && normalize(faq.question).includes(normalize(q)),
  );
  const filtered = Boolean(category || q);

  return (
    <>
      <PostsHeader tab="FAQ" actions={<FaqAddButton />} />

      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-x-3">
            <p className="text-label-m text-gray-900">전체 {faqs.length}건</p>
            {filtered && <p className="text-caption text-gray-600">순서는 전체 목록에서 바꿀 수 있습니다.</p>}
          </div>
          <FilterForm key={`${category}|${q}`} action={ADMIN_ROUTES.faq}>
            <FilterSelect
              name="category"
              label="분류"
              defaultValue={category}
              className="md:w-45"
              selectClassName="h-12 text-label-s"
            >
              <option value="">모든 분류</option>
              {FAQ_CATEGORIES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </FilterSelect>
            <SearchField label="질문으로 검색" placeholder="질문으로 검색" defaultValue={q} inputClassName="h-12" />
          </FilterForm>
        </div>
        {faqs.length > 0 ? (
          <FaqBoard faqs={faqs} sortable={!filtered} />
        ) : (
          <EmptyList noun="질문이" resetHref={filtered && ADMIN_ROUTES.faq} />
        )}
      </div>
    </>
  );
}
