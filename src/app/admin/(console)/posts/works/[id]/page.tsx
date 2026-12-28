/** 작업 사례 수정 — 등록 화면과 같은 구성입니다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkForm } from "@/components/admin/posts/WorkForm";
import { adminTitle } from "@/constants/admin";
import { getOtherBrands, getWorkParts, parseAdminWorkFilter, worksHref, worksQuery } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";
import { getWork, getWorkNotice } from "@/lib/works";

export const metadata: Metadata = { title: adminTitle("작업 사례 수정") };

export default async function EditWorkPage({ params, searchParams }: PageProps<"/admin/posts/works/[id]">) {
  await requireAdmin("posts");
  const { id } = await params;
  const work = /^\d{1,9}$/.test(id) ? await getWork(Number(id)) : null;
  if (!work) notFound();

  const filter = parseAdminWorkFilter(await searchParams);
  const [parts, otherBrands, notice] = await Promise.all([getWorkParts(work.id), getOtherBrands(), getWorkNotice()]);
  return (
    <WorkForm
      work={{ ...work, parts }}
      today={work.date}
      otherBrands={otherBrands}
      notice={notice}
      backHref={worksHref(filter)}
      query={worksQuery(filter)}
    />
  );
}
