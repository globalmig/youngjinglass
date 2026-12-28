/** 공지 수정 — 등록 화면과 같은 구성입니다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoticeForm } from "@/components/admin/posts/NoticeForm";
import { adminTitle } from "@/constants/admin";
import { noticesHref, noticesQuery, parseAdminNoticeFilter } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";
import { getNotice } from "@/lib/notices";

export const metadata: Metadata = { title: adminTitle("공지 수정") };

export default async function EditNoticePage({ params, searchParams }: PageProps<"/admin/posts/notices/[id]">) {
  await requireAdmin("posts");
  const { id } = await params;
  const notice = /^\d{1,9}$/.test(id) ? await getNotice(Number(id)) : null;
  if (!notice) notFound();

  const filter = parseAdminNoticeFilter(await searchParams);
  return (
    <NoticeForm notice={notice} today={notice.date} backHref={noticesHref(filter)} query={noticesQuery(filter)} />
  );
}
