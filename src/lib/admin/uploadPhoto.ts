/**
 * 브라우저에서 사진을 줄여 올립니다. 폭 1600px(화면 전체에 쓰는 배너는 2560px)·WebP로 바꾸며, 촬영 위치 같은 부가 정보도 함께 지워집니다.
 *   const { src, width, height } = await uploadPhoto(file);
 */
const MAX_HEIGHT = 2400;

export interface UploadedPhoto {
  src: string;
  width: number;
  height: number;
}

export async function uploadPhoto(file: File, maxWidth = 1600): Promise<UploadedPhoto> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxWidth / bitmap.width, MAX_HEIGHT / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.fillStyle = "#fff"; // 투명한 PNG가 검게 바뀌지 않게 합니다.
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  let blob = await toBlob("image/webp");
  // WebP로 저장하지 못하는 브라우저(구형 Safari)는 JPG로 올립니다.
  if (blob?.type !== "image/webp") blob = await toBlob("image/jpeg");
  if (!blob) throw new Error("encode");

  const response = await fetch("/admin/media", { method: "POST", body: blob });
  if (!response.ok) throw new Error(`upload ${response.status}`);
  const { src } = (await response.json()) as { src: string };
  return { src, width: canvas.width, height: canvas.height };
}
