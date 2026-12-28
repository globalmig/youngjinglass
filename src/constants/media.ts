/** R2 사진 주소와 제공 크기. 사진은 /media/{R2 키}로 읽고, ?w=로 폭을 지정합니다. */
export const MEDIA_PREFIX = "/media/";
export const MEDIA_WIDTHS = [384, 640, 828, 1080, 1600, 2560] as const;

/** 요청한 폭 이상인 가장 작은 제공 크기 */
export const mediaWidth = (width: number) =>
  MEDIA_WIDTHS.find((size) => size >= width) ?? MEDIA_WIDTHS[MEDIA_WIDTHS.length - 1];
