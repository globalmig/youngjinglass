/** 회사 정보 > 시설 사진 — Figma admin-company-facility */
import type { Metadata } from "next";
import { CompanyHeader } from "@/components/admin/site/CompanyHeader";
import { PhotoAddButton, PhotoBoard } from "@/components/admin/site/PhotoBoard";
import { adminTitle } from "@/constants/admin";
import { requireAdmin } from "@/lib/admin/session";
import { getSitePhotos } from "@/lib/site";

export const metadata: Metadata = { title: adminTitle("시설 사진") };

export default async function AdminFacilityPage() {
  await requireAdmin("company");
  const photos = await getSitePhotos("facility");
  return (
    <>
      <CompanyHeader tab="시설 사진" actions={<PhotoAddButton kind="facility" count={photos.length} />} />
      <PhotoBoard
        kind="facility"
        photos={photos}
        title="시설 사진"
        description="회사소개 페이지에 보이는 사진입니다. 순서대로 한 줄에 3장씩 표시됩니다."
      />
    </>
  );
}
