/**
 * 회사소개 Facility — Figma 'Facility' (제목 / 시설 사진, 모바일 1열 · md 2열 · lg 3열)
 * 애니메이션(Figma 주석): 제목 묶음 single order 1 / 사진 group order 2
 * 사진과 이름은 관리자 '회사 정보 > 시설 사진'에서 바꿉니다. 사진이 없으면 구역을 숨깁니다.
 */
import { MediaImage } from "@/components/common/MediaImage";
import { SectionTitle } from "@/components/user/SectionTitle";
import { MotionScope, Reveal, RevealItem } from "@/lib/motion";
import { getSitePhotos } from "@/lib/site";

export async function FacilitySection() {
  const facilities = await getSitePhotos("facility");
  if (facilities.length === 0) return null;

  return (
    <MotionScope className="flex flex-col gap-10 bg-white px-gutter py-section lg:gap-16">
      <Reveal order={1}>
        <SectionTitle
          eyebrow="FACILITY"
          title="현장을 받치는 공간과 인프라"
          description="서울 본사와 물류창고, 작업 차량까지 영진의 모든 작업이 이곳에서 시작됩니다."
        />
      </Reveal>
      <Reveal preset="group" order={2} as="ul" className="grid gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-12">
        {facilities.map((facility) => (
          <RevealItem as="li" key={facility.src}>
            <figure className="flex flex-col gap-3 lg:gap-4">
              <div className="relative aspect-[464/310] overflow-hidden rounded-2xl bg-gray-200">
                <MediaImage
                  src={facility.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 464px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="text-title-2 text-gray-900">{facility.name}</figcaption>
            </figure>
          </RevealItem>
        ))}
      </Reveal>
    </MotionScope>
  );
}
