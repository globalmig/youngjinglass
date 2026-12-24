/**
 * 작업 사례 카드 — Figma 'Card / Work' (이미지 300px·radius/2xl + Eyebrow 브랜드 · Title/2 제목 · Caption 날짜)
 *   <WorkCard href="/works/1" image="/media/works/211/01.webp" brand="BENZ" title="BENZ E-CLASS 전면유리 교환" date="2026-12-10" />
 * date는 ISO(YYYY-MM-DD)로 넘기면 화면에는 YYYY.MM.DD로 표시됩니다.
 */
import Link from "next/link";
import { MediaImage } from "@/components/common/MediaImage";
import { cn } from "@/lib/cn";

export interface WorkCardProps {
  href: string;
  image: string;
  brand: string;
  title: string;
  date: string;
  /** 화면 폭별 사진 크기 (기본값: 3열 목록) */
  sizes?: string;
  /** 첫 화면에 보이는 사진이면 먼저 불러옵니다. */
  priority?: boolean;
  className?: string;
}

export function WorkCard({
  href,
  image,
  brand,
  title,
  date,
  sizes = "(min-width: 1024px) 464px, (min-width: 768px) 50vw, 100vw",
  priority,
  className,
}: WorkCardProps) {
  return (
    <Link href={href} className={cn("group flex flex-col gap-5 lg:gap-6", className)}>
      <div className="relative aspect-[464/300] overflow-hidden rounded-2xl bg-gray-200">
        <MediaImage
          src={image}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-eyebrow text-brand-primary">{brand}</p>
        <h3 className="truncate text-title-2 text-gray-900 group-hover:underline">{title}</h3>
        <time dateTime={date} className="text-caption text-gray-400">
          {date.replaceAll("-", ".")}
        </time>
      </div>
    </Link>
  );
}
