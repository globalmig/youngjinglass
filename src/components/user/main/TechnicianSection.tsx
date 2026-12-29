/**
 * 메인 Technician — Figma 'Technician' (제목 + 버튼 / 작업 사진 슬라이더)
 * 애니메이션(Figma 주석): 제목·버튼 group order 1 / 사진 group order 2, 자동재생·무한 루프
 * 사진(3~10장): 관리자 '메인 화면 관리'에서 바꿉니다.
 */
import { Button } from "@/components/common/Button";
import { PhotoSlider } from "@/components/user/main/PhotoSlider";
import { SectionTitle } from "@/components/user/SectionTitle";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";
import { getSitePhotos } from "@/lib/site";

/** 모든 사진에 같은 대체 텍스트를 씁니다. */
const PHOTO_ALT = "자동차 유리 교환 작업 현장 사진";

export async function TechnicianSection() {
  const photos = await getSitePhotos("work");
  return (
    <MotionScope className="flex flex-col gap-10 overflow-hidden bg-white py-section lg:gap-16">
      <Reveal
        preset="group"
        order={1}
        className="flex flex-col items-start gap-8 px-gutter lg:flex-row lg:items-end lg:justify-between"
      >
        <RevealItem>
          <SectionTitle
            eyebrow="TECHNICIAN"
            title={["숙련된 작업자가", "직접 시공합니다"]}
            description={[
              "수입자동차 유리를 전문으로 다뤄 온 영진안전유리의 작업자가 ",
              "기존 유리 분리부터 새 유리 장착까지 직접 작업합니다.",
            ]}
          />
        </RevealItem>
        <RevealItem>
          <Button variant="outline-dark" size="s" href={ROUTES.services.why}>
            영진의 차별점 보기
          </Button>
        </RevealItem>
      </Reveal>
      <PhotoSlider label="작업 사진" photos={photos.map(({ src }) => ({ src, alt: PHOTO_ALT }))} order={2} />
    </MotionScope>
  );
}
