/** 공지 등록 — Figma admin-notices-form */
import type { Metadata } from "next";
import { NoticeForm } from "@/components/admin/posts/NoticeForm";
import { adminTitle } from "@/constants/admin";
import { toKoreanDate } from "@/lib/admin/inquiries";
import { noticesHref, noticesQuery, parseAdminNoticeFilter } from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: adminTitle("공지 등록") };

export default async function NewNoticePage({ searchParams }: PageProps<"/admin/posts/notices/new">) {
  await requireAdmin("posts");
  const filter = parseAdminNoticeFilter(await searchParams);
  return (
    <NoticeForm
      notice={null}
      today={toKoreanDate(new Date())}
      backHref={noticesHref(filter)}
      query={noticesQuery(filter)}
    />
  );
}
