/** 관리자가 올린 사진 저장·정리 (R2 바인딩 MEDIA) */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MEDIA_PREFIX } from "@/constants/media";
import { getDb } from "@/lib/db";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const TYPES = [
  { type: "image/jpeg", ext: "jpg", test: (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", ext: "png", test: (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  {
    type: "image/webp",
    ext: "webp",
    test: (b: Uint8Array) => String.fromCharCode(...b.subarray(0, 4), ...b.subarray(8, 12)) === "RIFFWEBP",
  },
];

/** 사진을 저장하고 주소(/media/…)를 돌려줍니다. 파일 이름이 아니라 내용으로 형식을 확인하며, 사진이 아니면 null입니다. */
export async function savePhoto(data: ArrayBuffer) {
  const format = TYPES.find(({ test }) => test(new Uint8Array(data)));
  if (!format) return null;
  const { env } = await getCloudflareContext({ async: true });
  const key = `posts/${new Date().getFullYear()}/${crypto.randomUUID()}.${format.ext}`;
  await env.MEDIA.put(key, data, { httpMetadata: { contentType: format.type } });
  return `${MEDIA_PREFIX}${key}`;
}

/** 글에서 빠진 사진 가운데 다른 글·설정에서도 쓰지 않는 것만 지웁니다. 실패해도 글 저장에는 영향이 없습니다. */
export async function removeUnusedPhotos(srcs: string[]) {
  const targets = [...new Set(srcs)].filter((src) => src.startsWith(MEDIA_PREFIX));
  if (targets.length === 0) return;
  try {
    const db = await getDb();
    const used = db.prepare(
      `SELECT EXISTS (SELECT 1 FROM works WHERE cover = ?1 OR instr(body, ?2))
           OR EXISTS (SELECT 1 FROM notices WHERE instr(body, ?2))
           OR EXISTS (SELECT 1 FROM settings WHERE instr(value, ?2)) AS used`,
    );
    const results = await db.batch<{ used: number }>(targets.map((src) => used.bind(src, JSON.stringify(src))));
    const keys = targets.filter((_, i) => !results[i].results[0].used).map((src) => src.slice(MEDIA_PREFIX.length));
    if (keys.length === 0) return;
    const { env } = await getCloudflareContext({ async: true });
    await env.MEDIA.delete(keys);
  } catch (error) {
    console.error("사진 정리 실패", error instanceof Error ? error.name : "unknown");
  }
}
