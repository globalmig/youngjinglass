/** 문의 추가 — Figma admin-inquiries-form */
import type { Metadata } from "next";
import { InquiryCreateForm } from "@/components/admin/inquiries/InquiryCreateForm";
import { adminTitle } from "@/constants/admin";
import { inquiriesHref, inquiryQuery, parseInquiryFilter } from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: adminTitle("문의 추가") };

export default async function NewInquiryPage({ searchParams }: PageProps<"/admin/inquiries/new">) {
  await requireAdmin("inquiries");
  const filter = parseInquiryFilter(await searchParams);
  return <InquiryCreateForm backHref={inquiriesHref(filter)} query={inquiryQuery(filter)} />;
}
