"use client";

/**
 * R2 사진용 next/image — 화면 폭에 맞는 크기를 /media 주소에서 받습니다.
 *   <MediaImage src="/media/works/213/01.webp" alt="…" width={725} height={640} sizes="100vw" />
 * public 폴더 이미지에는 next/image를 그대로 씁니다.
 */
import Image, { type ImageProps } from "next/image";
import { mediaWidth } from "@/constants/media";

type MediaImageProps = Omit<ImageProps, "loader" | "src"> & { src: string };

export function MediaImage({ alt, ...props }: MediaImageProps) {
  return <Image {...props} alt={alt} loader={({ src, width }) => `${src}?w=${mediaWidth(width)}`} />;
}
