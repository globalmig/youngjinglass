import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Breadcrumb } from "@/components/user/Breadcrumb";
import { ContactSection } from "@/components/user/ContactSection";
import { RichText } from "@/components/user/RichText";
import { AdjacentWorks } from "@/components/user/works/AdjacentWorks";
import { ContactSidebar } from "@/components/user/works/ContactSidebar";
import { getAdjacentWorks, getWork, getWorkNotice, parseWorkFilter, workHref } from "@/lib/works";

type Props = PageProps<"/works/[id]">;

const findWork = async (params: Props["params"]) => {
  const { id } = await params;
  return /^\d{1,9}$/.test(id) ? getWork(Number(id)) : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await findWork(params);
  if (!work) return {};
  const description = `영진안전유리의 ${work.title} 작업 사례입니다. 실제 작업 과정을 사진으로 확인해 보세요.`;
  return {
    title: work.title,
    description,
    openGraph: { title: work.title, description, images: [work.cover] },
  };
}

// 작업 사례 상세 (Figma 페이지별 디자인 > desktop-works-detail 229:1135)
export default async function WorkDetailPage({ params, searchParams }: Props) {
  const work = await findWork(params);
  if (!work) notFound();

  const filter = parseWorkFilter(await searchParams);
  const [{ next, prev }, notice] = await Promise.all([getAdjacentWorks(work, filter), getWorkNotice()]);

  return (
    <main id="main">
      <div className="flex justify-between px-gutter pt-16 pb-16 md:pt-24 lg:pt-38">
        <ContactSidebar />

        <article className="flex w-full min-w-0 flex-col gap-10 lg:w-grid-8">
          <header className="flex flex-col gap-6 border-b border-gray-200 pb-6">
            <Breadcrumb items={[{ label: "작업 사례", href: workHref(filter) }]} />
            <div className="flex flex-col gap-3">
              <p className="text-eyebrow text-brand-primary">{work.brand}</p>
              <h2 className="text-heading-2 text-gray-900">{work.title}</h2>
              <time dateTime={work.date} className="text-caption text-gray-400">
                {work.date.replaceAll("-", ".")}
              </time>
            </div>
          </header>

          <div className="flex flex-col gap-12 lg:gap-16">
            <RichText doc={work.body} imageAlt={`${work.title} 작업 사진`} />

            {notice && (
              <section className="flex flex-col gap-3 rounded-2xl bg-gray-50 p-6 lg:p-10">
                <h3 className="text-label-l text-gray-900">{notice.title}</h3>
                <p className="text-body-m whitespace-pre-line text-gray-600">{notice.body}</p>
              </section>
            )}

            <div className="flex flex-col items-center gap-10">
              <AdjacentWorks next={next} prev={prev} filter={filter} />
              <Button variant="outline-dark" icon={null} href={workHref(filter)}>
                목록으로
              </Button>
            </div>
          </div>
        </article>
      </div>
      <div className="lg:hidden">
        <ContactSection />
      </div>
    </main>
  );
}
