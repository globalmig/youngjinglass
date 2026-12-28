"use client";

/**
 * R2 사진용 next/image — 화면 폭에 맞는 크기를 /media 주소에서 받습니다.
 *   <MediaImage src="/media/works/213/01.webp" alt="…" width={725} height={640} sizes="100vw" />
 * /media/가 아닌 주소(public 폴더 이미지)는 next/image 기본 방식으로 처리합니다. 관리자에서 바꿀 수 있는 사진에 씁니다.
 */
import Image, { type ImageProps } from "next/image";
import { MEDIA_PREFIX, mediaWidth } from "@/constants/media";

type MediaImageProps = Omit<ImageProps, "loader" | "src"> & { src: string };

export function MediaImage({ alt, ...props }: MediaImageProps) {
  if (!props.src.startsWith(MEDIA_PREFIX)) return <Image {...props} alt={alt} />;
  return <Image {...props} alt={alt} loader={({ src, width }) => `${src}?w=${mediaWidth(width)}`} />;
}
