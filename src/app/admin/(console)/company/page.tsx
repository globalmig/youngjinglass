/** 회사 정보 > 기본 정보 — Figma admin-company */
import type { Metadata } from "next";
import { CompanyForm } from "@/components/admin/site/CompanyForm";
import { adminTitle } from "@/constants/admin";
import { requireAdmin } from "@/lib/admin/session";
import { getCompanyInfo } from "@/lib/site";

export const metadata: Metadata = { title: adminTitle("회사 정보") };

export default async function AdminCompanyPage() {
  await requireAdmin("company");
  return <CompanyForm company={await getCompanyInfo()} />;
}
