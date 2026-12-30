/**
 * R2(바인딩 MEDIA) 사진 응답: /media/works/213/01.webp?w=640
 * next/image 기본 최적화는 배포 환경에서 정적 파일만 읽으므로, 여기서 Cloudflare Images(바인딩 IMAGES)로 줄입니다.
 * 같은 키의 파일은 바꾸지 않는다고 보고 1년간 캐시합니다. 사진을 교체할 때는 새 키로 올립니다.
 * 동영상(mp4)은 줄이지 않고 그대로 보냅니다. 아이폰 Safari는 구간 요청(Range → 206)을 지원해야 재생합니다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MEDIA_WIDTHS } from "@/constants/media";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
};

/** "bytes=0-99", "bytes=100-", "bytes=-100" → 시작 위치와 길이. 범위를 벗어나면 null */
function parseRange(range: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return undefined; // 지원하지 않는 형식은 전체를 보냅니다.
  const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0);
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start > end ? null : { offset: start, length: end - start + 1 };
}

async function videoResponse(bucket: R2Bucket, key: string, rangeHeader: string | null) {
  const head = await bucket.head(key);
  if (!head || head.httpMetadata?.contentType !== "video/mp4") return new Response("Not Found", { status: 404 });

  const range = rangeHeader ? parseRange(rangeHeader, head.size) : undefined;
  if (range === null) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${head.size}` } });
  }
  const object = await bucket.get(key, range && { range });
  if (!object) return new Response("Not Found", { status: 404 });

  const headers = new Headers({
    ...CACHE_HEADERS,
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Content-Length": String(range?.length ?? head.size),
  });
  if (range) headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${head.size}`);
  return new Response(object.body, { status: range ? 206 : 200, headers });
}

export async function GET(request: Request, { params }: RouteContext<"/media/[...key]">) {
  const { key } = await params;
  const { env } = await getCloudflareContext({ async: true });
  const path = key.join("/");
  if (path.endsWith(".mp4")) return videoResponse(env.MEDIA, path, request.headers.get("range"));

  const object = await env.MEDIA.get(path);
  const type = object?.httpMetadata?.contentType ?? "";
  // SVG는 스크립트를 담을 수 있어 내보내지 않습니다.
  if (!object || !/^image\/(webp|jpeg|png|avif|gif)$/.test(type)) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = {
    "Content-Type": type,
    ...CACHE_HEADERS,
  };
  const width = Number(new URL(request.url).searchParams.get("w"));
  if (!env.IMAGES || !(MEDIA_WIDTHS as readonly number[]).includes(width)) {
    return new Response(object.body, { headers });
  }

  const result = await env.IMAGES.input(object.body)
    .transform({ width, fit: "scale-down" })
    .output({ format: "image/webp", quality: 80 });
  return new Response(result.image(), { headers: { ...headers, "Content-Type": "image/webp" } });
}
