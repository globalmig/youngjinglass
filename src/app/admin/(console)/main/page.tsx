/** 메인 화면 관리 — Figma admin-main. 배너 사진과 문구를 바꾸며, 배너의 버튼은 고정입니다. */
import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { HeroCopyForm } from "@/components/admin/site/HeroCopyForm";
import { PhotoAddButton, PhotoBoard } from "@/components/admin/site/PhotoBoard";
import { adminTitle } from "@/constants/admin";
import { requireAdmin } from "@/lib/admin/session";
import { getHeroCopy, getSitePhotos } from "@/lib/site";

export const metadata: Metadata = { title: adminTitle("메인 화면 관리") };

export default async function AdminMainPage() {
  await requireAdmin("main");
  const [photos, copy] = await Promise.all([getSitePhotos("hero"), getHeroCopy()]);
  return (
    <>
      <PageHeader
        title="메인 화면 관리"
        description="홈페이지 메인 화면 맨 위의 배너 사진과 문구를 바꿉니다."
        actions={<PhotoAddButton kind="hero" count={photos.length} />}
      />
      <PhotoBoard
        kind="hero"
        photos={photos}
        title="메인 배너 사진"
        description="메인 화면 맨 위에 순서대로 바뀌며 보이는 사진입니다. 가로 2560px 이상의 가로형 사진을 권장합니다."
      />
      <HeroCopyForm copy={copy} />
    </>
  );
}
