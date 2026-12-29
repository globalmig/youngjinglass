/**
 * 하위 페이지 상단 비주얼 — Figma 'Sub Visual' (배경 사진 + 경로·제목·설명, 높이: 모바일 40vh, 태블릿 60vh, 데스크탑 70vh)
 *   <SubVisual image="/images/…" breadcrumb={["유리교환 서비스"]} title="유리교환 서비스" description="…" />
 * 헤더가 이 위에 겹칩니다. 쓰는 페이지의 주소는 Header.tsx의 OVERLAY_SECTIONS에 있어야 합니다.
 * 애니메이션(Figma 주석): 배경 preset: parallax / 문구 group order 1
 */
import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { MotionScope, Parallax, Reveal, RevealItem } from "@/lib/motion";

interface SubVisualProps {
  image: string;
  /** HOME 다음에 올 경로 이름. 마지막이 현재 위치입니다. */
  breadcrumb: readonly string[];
  title: string;
  description: string;
}

export function SubVisual({ image, breadcrumb, title, description }: SubVisualProps) {
  return (
    <MotionScope className="relative isolate flex h-[40vh] min-h-fit flex-col justify-end overflow-hidden bg-gray-950 px-gutter pt-[calc(var(--spacing-header)+0.75rem)] pb-8 text-white md:h-[60vh] md:pt-header md:pb-16 lg:h-[70svh] lg:min-h-[560px] lg:pb-24">
      <Parallax className="-z-20">
        <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
      </Parallax>
      {/* 글자 가독성용 그라데이션 (Figma: 왼쪽 84% → 오른쪽 30%) */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-[#111214]/84 to-[#111214]/30" />

      <Reveal preset="group" order={1} className="flex flex-col items-start gap-3 lg:gap-4">
        <RevealItem>
          <nav aria-label="현재 위치">
            <ol className="flex flex-wrap text-caption">
              <li>
                <Link href={ROUTES.home} className="hover:underline">
                  HOME
                </Link>
              </li>
              {breadcrumb.map((name, i) => (
                <li
                  key={name}
                  aria-current={i === breadcrumb.length - 1 ? "location" : undefined}
                  className="before:px-2 before:content-['/'/'']"
                >
                  {name}
                </li>
              ))}
            </ol>
          </nav>
        </RevealItem>
        <RevealItem as="h2" className="text-heading-1">
          {title}
        </RevealItem>
        <RevealItem as="p" className="text-body-l">
          {description}
        </RevealItem>
      </Reveal>
    </MotionScope>
  );
}
