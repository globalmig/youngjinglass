/** 메인 화면 관리 — Figma admin-main. 배너 사진·문구와 작업 현장 사진을 바꾸며, 버튼과 작업 현장 문구는 고정입니다. */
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
  const [photos, copy, workPhotos] = await Promise.all([
    getSitePhotos("hero"),
    getHeroCopy(),
    getSitePhotos("work"),
  ]);
  return (
    <>
      <PageHeader
        title="메인 화면 관리"
        description="홈페이지 메인 화면의 배너 사진과 문구, 작업 현장 사진을 바꿉니다."
      />
      <PhotoBoard
        kind="hero"
        photos={photos}
        title="메인 배너 사진"
        description="메인 화면 맨 위에 순서대로 바뀌며 보이는 사진입니다. 가로 2560px 이상의 가로형 사진을 권장합니다."
        action={<PhotoAddButton kind="hero" count={photos.length} />}
      />
      <HeroCopyForm copy={copy} />
      <PhotoBoard
        kind="work"
        photos={workPhotos}
        title="작업 현장 사진"
        description="배너 아래 '숙련된 작업자가 직접 시공합니다' 구역에서 순서대로 넘어가는 사진입니다. 가로 1600px 이상의 가로형 사진을 권장합니다."
        action={<PhotoAddButton kind="work" count={workPhotos.length} />}
      />
    </>
  );
}
