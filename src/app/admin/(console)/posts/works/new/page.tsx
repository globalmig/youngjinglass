/** 작업 사례 등록 — Figma admin-works-form */
import type { Metadata } from "next";
import { WorkForm } from "@/components/admin/posts/WorkForm";
import { adminTitle } from "@/constants/admin";
import { toKoreanDate } from "@/lib/admin/inquiries";
import { getOtherBrands, parseAdminWorkFilter, worksHref, worksQuery } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";
import { getWorkNotice } from "@/lib/works";

export const metadata: Metadata = { title: adminTitle("작업 사례 등록") };

export default async function NewWorkPage({ searchParams }: PageProps<"/admin/posts/works/new">) {
  await requireAdmin("posts");
  const [otherBrands, notice] = await Promise.all([getOtherBrands(), getWorkNotice()]);
  const filter = parseAdminWorkFilter(await searchParams);
  return (
    <WorkForm
      work={null}
      today={toKoreanDate(new Date())}
      otherBrands={otherBrands}
      notice={notice}
      backHref={worksHref(filter)}
      query={worksQuery(filter)}
    />
  );
}
